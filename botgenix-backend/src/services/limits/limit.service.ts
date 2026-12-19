import { MessageRole } from "@/generated/prisma/client";
import { prisma } from "@/config/database";
import { assignFreePlanToOrganizationRepo } from "@/modules/billing/billing.repository";
import { PlanLimitError } from "@/errors";
import { createModuleLogger } from "@/utils/logger";

import { ACTIVE_SUBSCRIPTION_STATUSES } from "./limits.constants";

const log = createModuleLogger("limits");
import type { OrgLimits, OrgUsage } from "./limits.types";

export type { OrgLimits, OrgUsage } from "./limits.types";

export const getOrgSubscriptionWithPlan = async (organizationId: string) => {
  return prisma.subscription.findUnique({
    where: { organizationId },
    include: { plan: true },
  });
};

export const hasBotCustomization = (subscription: Awaited<ReturnType<typeof getOrgSubscriptionWithPlan>>) =>
  Boolean(subscription && ACTIVE_SUBSCRIPTION_STATUSES.includes(subscription.status) &&
    ["pro", "business"].includes(subscription.plan.slug.toLowerCase()));

export const assertCanCustomizeBot = async (organizationId: string) => {
  if (!hasBotCustomization(await getOrgSubscriptionWithPlan(organizationId))) {
    throw new PlanLimitError("bot_customization", "Bot customization is available on Pro and Business.");
  }
};

export const getOrgLimits = async (
  organizationId: string
): Promise<OrgLimits> => {
  let subscription = await getOrgSubscriptionWithPlan(organizationId);

  if (!subscription) {
    subscription = await assignFreePlanToOrganizationRepo(organizationId);
  }

  if (!ACTIVE_SUBSCRIPTION_STATUSES.includes(subscription.status)) {
    throw new PlanLimitError(
      "subscription",
      "No active subscription found for this organization"
    );
  }

  return {
    planId: subscription.planId,
    planName: subscription.plan.name,
    planSlug: subscription.plan.slug,
    canCustomizeBot: hasBotCustomization(subscription),
    maxBots: subscription.plan.maxBots,
    maxDocuments: subscription.plan.maxDocuments,
    maxMessages: subscription.plan.maxMessages,
    maxStorageBytes: Number(subscription.plan.maxStorageBytes),
    currentPeriodStart: subscription.currentPeriodStart,
    currentPeriodEnd: subscription.currentPeriodEnd,
    status: subscription.status,
  };
};

export const getOrgUsage = async (
  organizationId: string,
  periodStart: Date
): Promise<OrgUsage> => {
  const [bots, documents, messages, storage] = await Promise.all([
    prisma.bot.count({ where: { organizationId } }),
    prisma.document.count({ where: { organizationId } }),
    prisma.message.count({
      where: {
        role: MessageRole.USER,
        createdAt: { gte: periodStart },
        conversation: { organizationId },
      },
    }),
    prisma.document.aggregate({
      where: { organizationId },
      _sum: { fileSizeBytes: true },
    }),
  ]);

  return {
    bots,
    documents,
    messages,
    storageBytes: storage._sum.fileSizeBytes ?? 0,
  };
};

export const getOrgLimitsAndUsage = async (organizationId: string) => {
  const limits = await getOrgLimits(organizationId);
  const usage = await getOrgUsage(
    organizationId,
    limits.currentPeriodStart
  );

  return { limits, usage };
};

export const assertCanCreateBot = async (organizationId: string) => {
  const { limits, usage } = await getOrgLimitsAndUsage(organizationId);

  if (usage.bots >= limits.maxBots) {
    log.warn(
      { organizationId, limitType: "bots", usage: usage.bots, max: limits.maxBots },
      "Plan limit exceeded"
    );
    throw new PlanLimitError(
      "bots",
      `Bot limit reached (${limits.maxBots} on ${limits.planName} plan)`
    );
  }
};

export const assertCanUploadDocument = async (
  organizationId: string,
  incomingBytes = 0
) => {
  const { limits, usage } = await getOrgLimitsAndUsage(organizationId);

  if (usage.documents >= limits.maxDocuments) {
    log.warn(
      {
        organizationId,
        limitType: "documents",
        usage: usage.documents,
        max: limits.maxDocuments,
      },
      "Plan limit exceeded"
    );
    throw new PlanLimitError(
      "documents",
      `Document limit reached (${limits.maxDocuments} on ${limits.planName} plan)`
    );
  }

  if (usage.storageBytes + incomingBytes > limits.maxStorageBytes) {
    log.warn(
      {
        organizationId,
        limitType: "storage",
        usage: usage.storageBytes,
        incomingBytes,
        max: limits.maxStorageBytes,
      },
      "Plan limit exceeded"
    );
    throw new PlanLimitError(
      "storage",
      `Storage limit reached (${limits.maxStorageBytes} bytes on ${limits.planName} plan)`
    );
  }
};

export const assertCanSendMessage = async (organizationId: string) => {
  const { limits, usage } = await getOrgLimitsAndUsage(organizationId);

  if (usage.messages >= limits.maxMessages) {
    log.warn(
      {
        organizationId,
        limitType: "messages",
        usage: usage.messages,
        max: limits.maxMessages,
      },
      "Plan limit exceeded"
    );
    throw new PlanLimitError(
      "messages",
      `Message limit reached (${limits.maxMessages} this period on ${limits.planName} plan)`
    );
  }
};
