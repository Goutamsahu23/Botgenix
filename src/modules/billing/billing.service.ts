import { getAppUrl } from "@/config/stripe";
import { BillingError } from "@/errors";
import { getOrgLimitsAndUsage } from "@/services/limits/limit.service";
import { createModuleLogger } from "@/utils/logger";

import {
  BILLING_CANCEL_PATH,
  BILLING_PORTAL_RETURN_PATH,
  BILLING_SUCCESS_PATH,
} from "./billing.constants";
import {
  assignFreePlanToOrganizationRepo,
  findOrganizationByStripeCustomerIdRepo,
  findPlanByIdRepo,
  getOrganizationBillingRepo,
  listActivePlansRepo,
} from "./billing.repository";
import type { StripeCheckoutSession, StripeInvoice } from "./billing.types";
import {
  ensureStripe,
  getOrCreateStripeCustomer,
  normalizeStripeSubscription,
  syncStripeSubscription,
} from "./billing.utils";

const log = createModuleLogger("billing");

export const listPlans = async () => {
  return listActivePlansRepo();
};

export const getSubscriptionSummary = async (organizationId: string) => {
  const { limits, usage } = await getOrgLimitsAndUsage(organizationId);
  const billing = await getOrganizationBillingRepo(organizationId);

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
    success_url: `${appUrl}${BILLING_SUCCESS_PATH}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}${BILLING_CANCEL_PATH}`,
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

  log.info(
    {
      organizationId,
      planId: plan.id,
      sessionId: session.id,
    },
    "Stripe checkout session created"
  );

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
    return_url: `${getAppUrl()}${BILLING_PORTAL_RETURN_PATH}`,
  });

  log.info({ organizationId }, "Stripe billing portal session created");

  return { url: session.url };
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

  log.info({ eventType: event.type, eventId: event.id }, "Stripe webhook received");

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
