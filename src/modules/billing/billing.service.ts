import { getAppUrl, isStripeEnabled, stripe } from "@/config/stripe";
import { BillingError } from "@/errors";
import {
  getOrgLimitsAndUsage,
} from "@/services/limits/limit.service";

import {
  assignFreePlanToOrganizationRepo,
  findOrganizationByStripeCustomerIdRepo,
  findPlanByIdRepo,
  findPlanByStripePriceIdRepo,
  getOrganizationBillingRepo,
  listActivePlansRepo,
  updateOrganizationStripeCustomerRepo,
  upsertSubscriptionRepo,
} from "./billing.repository";

type StripeSubscription = {
  id: string;
  status: string;
  customer: string;
  metadata: { organizationId?: string; planId?: string };
  items: { data: Array<{ price?: { id?: string } }> };
  current_period_start: number;
  current_period_end: number;
  cancel_at_period_end: boolean;
};

type StripeCheckoutSession = {
  mode: string;
  subscription: string | null;
  metadata?: { organizationId?: string; planId?: string };
};

type StripeInvoice = {
  customer: string;
  subscription?: string | null;
};

const normalizeStripeSubscription = (raw: unknown): StripeSubscription => {
  const sub = raw as Record<string, any>;

  return {
    id: sub.id,
    status: sub.status,
    customer:
      typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
    metadata: sub.metadata ?? {},
    items: sub.items ?? { data: [] },
    current_period_start:
      sub.current_period_start ?? sub.currentPeriodStart ?? 0,
    current_period_end: sub.current_period_end ?? sub.currentPeriodEnd ?? 0,
    cancel_at_period_end:
      sub.cancel_at_period_end ?? sub.cancelAtPeriodEnd ?? false,
  };
};

const mapStripeStatus = (
  status: string
): "ACTIVE" | "CANCELED" | "PAST_DUE" => {
  if (status === "active" || status === "trialing") {
    return "ACTIVE";
  }

  if (status === "past_due" || status === "unpaid") {
    return "PAST_DUE";
  }

  return "CANCELED";
};

const ensureStripe = () => {
  if (!isStripeEnabled() || !stripe) {
    throw new BillingError(
      "Billing is not configured on this server. Contact support.",
      503,
      "BILLING_UNAVAILABLE"
    );
  }

  return stripe;
};

export const listPlans = async () => {
  return listActivePlansRepo();
};

export const getSubscriptionSummary = async (organizationId: string) => {
  const billing = await getOrganizationBillingRepo(organizationId);
  const { limits, usage } = await getOrgLimitsAndUsage(organizationId);

  return {
    organization: {
      id: billing?.id,
      name: billing?.name,
      stripeCustomerId: billing?.stripeCustomerId,
    },
    subscription: billing?.subscriptions[0] ?? null,
    limits,
    usage,
    remaining: {
      bots: Math.max(0, limits.maxBots - usage.bots),
      documents: Math.max(0, limits.maxDocuments - usage.documents),
      messages: Math.max(0, limits.maxMessages - usage.messages),
      storageBytes: Math.max(0, limits.maxStorageBytes - usage.storageBytes),
    },
  };
};

export const assignFreePlanToOrganization = async (organizationId: string) => {
  return assignFreePlanToOrganizationRepo(organizationId);
};

const getOrCreateStripeCustomer = async (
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

  await updateOrganizationStripeCustomerRepo(
    organizationId,
    customer.id
  );

  return customer.id;
};

export const createCheckoutSession = async (
  organizationId: string,
  planId: string,
  customerEmail?: string
) => {
  const client = ensureStripe();
  const plan = await findPlanByIdRepo(planId);

  if (!plan) {
    throw new BillingError("The selected plan was not found.", 404, "PLAN_NOT_FOUND");
  }

  if (plan.price <= 0) {
    throw new BillingError("The free plan does not require checkout.");
  }

  if (!plan.stripePriceId) {
    throw new BillingError(
      "This plan is not linked to Stripe yet. Set stripePriceId first.",
      503,
      "PLAN_NOT_CONFIGURED"
    );
  }

  const customerId = await getOrCreateStripeCustomer(
    organizationId,
    customerEmail
  );

  const appUrl = getAppUrl();

  const session = await client.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: plan.stripePriceId, quantity: 1 }],
    success_url: `${appUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/billing/cancel`,
    metadata: {
      organizationId,
      planId: plan.id,
    },
    subscription_data: {
      metadata: {
        organizationId,
        planId: plan.id,
      },
    },
  });

  return { url: session.url, sessionId: session.id };
};

export const createPortalSession = async (organizationId: string) => {
  const client = ensureStripe();
  const org = await getOrganizationBillingRepo(organizationId);

  if (!org?.stripeCustomerId) {
    throw new BillingError(
      "No Stripe customer found. Complete checkout before opening the billing portal.",
      404,
      "CUSTOMER_NOT_FOUND"
    );
  }

  const session = await client.billingPortal.sessions.create({
    customer: org.stripeCustomerId,
    return_url: `${getAppUrl()}/billing`,
  });

  return { url: session.url };
};

const syncStripeSubscription = async (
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
    currentPeriodEnd: new Date(
      stripeSubscription.current_period_end * 1000
    ),
    cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
  });
};

export const handleStripeWebhook = async (
  payload: Buffer,
  signature: string | undefined
) => {
  const client = ensureStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new BillingError(
      "Stripe webhook secret is not configured.",
      503,
      "WEBHOOK_NOT_CONFIGURED"
    );
  }

  if (!signature) {
    throw new BillingError(
      "Missing Stripe signature header.",
      400,
      "WEBHOOK_SIGNATURE_MISSING"
    );
  }

  const event = client.webhooks.constructEvent(
    payload,
    signature,
    webhookSecret
  );

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as StripeCheckoutSession;

      if (session.mode === "subscription" && session.subscription) {
        const subscription = normalizeStripeSubscription(
          await client.subscriptions.retrieve(session.subscription)
        );

        await syncStripeSubscription(
          subscription,
          session.metadata?.organizationId
        );
      }

      break;
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = normalizeStripeSubscription(event.data.object);
      await syncStripeSubscription(subscription);
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as StripeInvoice;
      const customerId = invoice.customer as string;
      const org = await findOrganizationByStripeCustomerIdRepo(customerId);

      if (org && invoice.subscription) {
        const subscription = normalizeStripeSubscription(
          await client.subscriptions.retrieve(invoice.subscription)
        );
        await syncStripeSubscription(subscription, org.id);
      }

      break;
    }

    default:
      break;
  }

  return { received: true, type: event.type };
};
