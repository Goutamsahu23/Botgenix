import { getAppUrl, isStripeEnabled, stripe } from "@/config/stripe";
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

export class BillingError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "BillingError";
    this.statusCode = statusCode;
  }
}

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
    throw new BillingError("Stripe is not configured", 503);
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
    throw new BillingError("Organization not found", 404);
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
    throw new BillingError("Plan not found", 404);
  }

  if (plan.price <= 0) {
    throw new BillingError("Free plan does not require checkout");
  }

  if (!plan.stripePriceId) {
    throw new BillingError(
      "Plan is not linked to Stripe. Set stripePriceId first.",
      503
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
      "No Stripe customer found. Complete checkout first.",
      404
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
    throw new BillingError("Organization not found for subscription");
  }

  const priceId = stripeSubscription.items.data[0]?.price?.id;
  const plan =
    (priceId ? await findPlanByStripePriceIdRepo(priceId) : null) ??
    (stripeSubscription.metadata.planId
      ? await findPlanByIdRepo(stripeSubscription.metadata.planId)
      : null);

  if (!plan) {
    throw new BillingError("Plan not found for Stripe subscription");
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
    throw new BillingError("STRIPE_WEBHOOK_SECRET is not configured", 503);
  }

  if (!signature) {
    throw new BillingError("Missing Stripe signature", 400);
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
