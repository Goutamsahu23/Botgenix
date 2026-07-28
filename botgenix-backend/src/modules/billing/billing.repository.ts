import { SubscriptionStatus } from "@/generated/prisma/client";
import { prisma } from "@/config/database";
import { BillingError } from "@/errors";

export const listActivePlansRepo = async () => {
  return prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
};

export const findPlanByIdRepo = async (planId: string) => {
  return prisma.plan.findFirst({
    where: { id: planId, isActive: true },
  });
};

export const findPlanBySlugRepo = async (slug: string) => {
  return prisma.plan.findUnique({
    where: { slug },
  });
};

export const findPlanByStripePriceIdRepo = async (stripePriceId: string) => {
  return prisma.plan.findUnique({
    where: { stripePriceId },
  });
};

export const getOrganizationBillingRepo = async (organizationId: string) => {
  return prisma.organization.findUnique({
    where: { id: organizationId },
    select: {
      id: true,
      name: true,
      stripeCustomerId: true,
      subscriptions: {
        include: { plan: true },
      },
    },
  });
};

export const updateOrganizationStripeCustomerRepo = async (
  organizationId: string,
  stripeCustomerId: string
) => {
  return prisma.organization.update({
    where: { id: organizationId },
    data: { stripeCustomerId },
  });
};

export const upsertSubscriptionRepo = async (data: {
  organizationId: string;
  planId: string;
  status: SubscriptionStatus;
  stripeSubscriptionId?: string | null;
  stripePriceId?: string | null;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd?: boolean;
}) => {
  return prisma.subscription.upsert({
    where: { organizationId: data.organizationId },
    create: data,
    update: {
      planId: data.planId,
      status: data.status,
      stripeSubscriptionId: data.stripeSubscriptionId,
      stripePriceId: data.stripePriceId,
      currentPeriodStart: data.currentPeriodStart,
      currentPeriodEnd: data.currentPeriodEnd,
      cancelAtPeriodEnd: data.cancelAtPeriodEnd ?? false,
    },
    include: { plan: true },
  });
};

export const findOrganizationByStripeCustomerIdRepo = async (
  stripeCustomerId: string
) => {
  return prisma.organization.findUnique({
    where: { stripeCustomerId },
  });
};

export const assignFreePlanToOrganizationRepo = async (
  organizationId: string
) => {
  const freePlan = await findPlanBySlugRepo("free");

  if (!freePlan) {
    throw new BillingError(
      "Free plan is not configured. Run `pnpm exec prisma db seed` and try again.",
      503,
      "PLAN_NOT_CONFIGURED"
    );
  }

  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setUTCMonth(periodEnd.getUTCMonth() + 1);

  return upsertSubscriptionRepo({
    organizationId,
    planId: freePlan.id,
    status: "ACTIVE",
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    stripeSubscriptionId: null,
    stripePriceId: null,
    cancelAtPeriodEnd: false,
  });
};
