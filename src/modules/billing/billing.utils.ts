import { getAppUrl, isStripeEnabled, stripe } from "@/config/stripe";
import { BillingError } from "@/errors";

import {
  findOrganizationByStripeCustomerIdRepo,
  findPlanByIdRepo,
  findPlanByStripePriceIdRepo,
  getOrganizationBillingRepo,
  updateOrganizationStripeCustomerRepo,
  upsertSubscriptionRepo,
} from "./billing.repository";
import type {
  StripeCheckoutSession,
  StripeInvoice,
  StripeSubscription,
  StripeSubscriptionStatus,
} from "./billing.types";

export const normalizeStripeSubscription = (raw: unknown): StripeSubscription => {
  const sub = raw as Record<string, unknown>;

  return {
    id: sub.id as string,
    status: sub.status as string,
    customer:
      typeof sub.customer === "string"
        ? sub.customer
        : (sub.customer as { id?: string })?.id ?? "",
    metadata: (sub.metadata as StripeSubscription["metadata"]) ?? {},
    items: (sub.items as StripeSubscription["items"]) ?? { data: [] },
    current_period_start:
      (sub.current_period_start as number) ??
      (sub.currentPeriodStart as number) ??
      0,
    current_period_end:
      (sub.current_period_end as number) ??
      (sub.currentPeriodEnd as number) ??
      0,
    cancel_at_period_end:
      (sub.cancel_at_period_end as boolean) ??
      (sub.cancelAtPeriodEnd as boolean) ??
      false,
  };
};

export const mapStripeStatus = (status: string): StripeSubscriptionStatus => {
  if (status === "active" || status === "trialing") {
    return "ACTIVE";
  }

  if (status === "past_due" || status === "unpaid") {
    return "PAST_DUE";
  }

  return "CANCELED";
};

export const ensureStripe = () => {
  if (!isStripeEnabled() || !stripe) {
    throw new BillingError(
      "Billing is not configured on this server. Contact support.",
      503,
      "BILLING_UNAVAILABLE"
    );
  }

  return stripe;
};

export const getOrCreateStripeCustomer = async (
  organizationId: string,
  email?: string
) => {
  const client = ensureStripe();
  const org = await getOrganizationBillingRepo(organizationId);

  if (!org) {
    throw new BillingError("Organization not found.", 404, "ORG_NOT_FOUND");
  }

  if (org.stripeCustomerId) {
    return org.stripeCustomerId;
  }

  const customer = await client.customers.create({
    email,
    metadata: { organizationId },
  });

  await updateOrganizationStripeCustomerRepo(organizationId, customer.id);

  return customer.id;
};

export const syncStripeSubscription = async (
  stripeSubscription: StripeSubscription,
  organizationId?: string
) => {
  const orgId =
    organizationId ??
    stripeSubscription.metadata.organizationId ??
    (await findOrganizationByStripeCustomerIdRepo(
      stripeSubscription.customer as string
    ))?.id;

  if (!orgId) {
    throw new BillingError(
      "Could not match this subscription to an organization.",
      400,
      "SUBSCRIPTION_ORG_NOT_FOUND"
    );
  }

  const priceId = stripeSubscription.items.data[0]?.price?.id;
  const plan =
    (priceId ? await findPlanByStripePriceIdRepo(priceId) : null) ??
    (stripeSubscription.metadata.planId
      ? await findPlanByIdRepo(stripeSubscription.metadata.planId)
      : null);

  if (!plan) {
    throw new BillingError(
      "Could not match this subscription to a plan.",
      400,
      "SUBSCRIPTION_PLAN_NOT_FOUND"
    );
  }

  return upsertSubscriptionRepo({
    organizationId: orgId,
    planId: plan.id,
    status: mapStripeStatus(stripeSubscription.status),
    stripeSubscriptionId: stripeSubscription.id,
    stripePriceId: priceId ?? plan.stripePriceId,
    currentPeriodStart: new Date(
      stripeSubscription.current_period_start * 1000
    ),
    currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
    cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
  });
};

export type { StripeCheckoutSession, StripeInvoice };
