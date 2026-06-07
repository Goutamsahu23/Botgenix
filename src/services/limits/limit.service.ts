import { MessageRole, SubscriptionStatus } from "@/generated/prisma/client";
import { prisma } from "@/config/database";
import { assignFreePlanToOrganizationRepo } from "@/modules/billing/billing.repository";

import { PlanLimitError } from "@/utils/serviceError";

const ACTIVE_STATUSES: SubscriptionStatus[] = ["ACTIVE", "PAST_DUE"];

export type OrgLimits = {
  planId: string;
  planName: string;
  planSlug: string;
  maxBots: number;
  maxDocuments: number;
  maxMessages: number;
  maxStorageBytes: number;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  status: SubscriptionStatus;
};

export type OrgUsage = {
  bots: number;
  documents: number;
  messages: number;
  storageBytes: number;
};

export const getOrgSubscriptionWithPlan = async (organizationId: string) => {
  return prisma.subscription.findUnique({
    where: { organizationId },
    include: { plan: true },
  });
};

export const getOrgLimits = async (
  organizationId: string
): Promise<OrgLimits> => {
  let subscription = await getOrgSubscriptionWithPlan(organizationId);

  if (!subscription) {
    subscription = await assignFreePlanToOrganizationRepo(organizationId);
  }

  if (!ACTIVE_STATUSES.includes(subscription.status)) {
    throw new PlanLimitError(
      "subscription",
      "No active subscription found for this organization"
    );
  }

  return {
    planId: subscription.planId,
    planName: subscription.plan.name,
    planSlug: subscription.plan.slug,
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
    throw new PlanLimitError(
      "documents",
      `Document limit reached (${limits.maxDocuments} on ${limits.planName} plan)`
    );
  }

  if (usage.storageBytes + incomingBytes > limits.maxStorageBytes) {
    throw new PlanLimitError(
      "storage",
      `Storage limit reached (${limits.maxStorageBytes} bytes on ${limits.planName} plan)`
    );
  }
};

export const assertCanSendMessage = async (organizationId: string) => {
  const { limits, usage } = await getOrgLimitsAndUsage(organizationId);

  if (usage.messages >= limits.maxMessages) {
    throw new PlanLimitError(
      "messages",
      `Message limit reached (${limits.maxMessages} this period on ${limits.planName} plan)`
    );
  }
};
