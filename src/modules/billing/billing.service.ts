import crypto from "crypto";

import { getAppUrl, getRazorpayKeyId, isRazorpayEnabled, razorpay } from "@/config/razorpay";
import { BillingError } from "@/errors";
import { getOrgLimitsAndUsage } from "@/services/limits/limit.service";
import { createModuleLogger } from "@/utils/logger";

import {
  BILLING_PORTAL_RETURN_PATH,
} from "./billing.constants";
import {
  assignFreePlanToOrganizationRepo,
  findPlanByIdRepo,
  getOrganizationBillingRepo,
  listActivePlansRepo,
  upsertSubscriptionRepo,
} from "./billing.repository";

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

const ensureRazorpay = () => {
  if (!isRazorpayEnabled() || !razorpay) {
    throw new BillingError(
      "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
      503,
      "BILLING_NOT_CONFIGURED"
    );
  }

  return razorpay;
};

export const createCheckoutSession = async (
  organizationId: string,
  planId: string,
  customerEmail?: string
) => {
  const client = ensureRazorpay();
  const keyId = getRazorpayKeyId();
  const plan = await findPlanByIdRepo(planId);

  if (!plan) {
    throw new BillingError("The selected plan was not found.", 404, "PLAN_NOT_FOUND");
  }

  if (plan.price <= 0) {
    throw new BillingError("The free plan does not require checkout.");
  }

  const amount = Math.round(Number(plan.price) * 100);
  if (amount < 100) {
    throw new BillingError("Plan price is too low for checkout.");
  }

  // Razorpay test accounts are INR-first.
  const currency = "INR";

  const order = await client.orders.create({
    amount,
    currency,
    receipt: `bgx_${organizationId.slice(-8)}_${Date.now()}`.slice(0, 40),
    notes: {
      organizationId,
      planId: plan.id,
      planSlug: plan.slug,
      customerEmail: customerEmail ?? "",
    },
  });

  log.info(
    {
      organizationId,
      planId: plan.id,
      orderId: order.id,
      amount,
      currency,
    },
    "Razorpay order created"
  );

  return {
    keyId,
    orderId: order.id,
    amount: Number(order.amount),
    currency: order.currency,
    planId: plan.id,
    planName: plan.name,
    // Kept for older clients that expect a redirect URL.
    url: null as string | null,
    sessionId: order.id,
  };
};

export const verifyCheckoutPayment = async (
  organizationId: string,
  input: {
    planId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }
) => {
  ensureRazorpay();
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keySecret) {
    throw new BillingError(
      "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
      503,
      "BILLING_NOT_CONFIGURED"
    );
  }

  const plan = await findPlanByIdRepo(input.planId);
  if (!plan || plan.price <= 0) {
    throw new BillingError("The selected plan was not found.", 404, "PLAN_NOT_FOUND");
  }

  const payload = `${input.razorpayOrderId}|${input.razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(payload)
    .digest("hex");

  if (expected !== input.razorpaySignature) {
    throw new BillingError(
      "Payment signature verification failed.",
      400,
      "PAYMENT_VERIFICATION_FAILED"
    );
  }

  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setUTCMonth(periodEnd.getUTCMonth() + 1);

  const subscription = await upsertSubscriptionRepo({
    organizationId,
    planId: plan.id,
    status: "ACTIVE",
    stripeSubscriptionId: input.razorpayPaymentId,
    stripePriceId: plan.stripePriceId ?? plan.id,
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: false,
  });

  log.info(
    {
      organizationId,
      planId: plan.id,
      paymentId: input.razorpayPaymentId,
      orderId: input.razorpayOrderId,
    },
    "Razorpay payment verified and subscription activated"
  );

  return { subscription, plan };
};

export const createPortalSession = async (organizationId: string) => {
  const org = await getOrganizationBillingRepo(organizationId);
  const subscription = org?.subscriptions[0];

  if (!subscription?.stripeSubscriptionId) {
    throw new BillingError(
      "No paid subscription found for this organization.",
      404,
      "CUSTOMER_NOT_FOUND"
    );
  }

  // Razorpay does not provide a Stripe-style customer portal URL.
  // Send the user back to the in-app billing page to manage their plan.
  const url = `${getAppUrl()}${BILLING_PORTAL_RETURN_PATH}`;

  log.info({ organizationId }, "Billing portal redirect prepared");

  return { url };
};

export const handleStripeWebhook = async () => {
  throw new BillingError(
    "Stripe webhooks are disabled. Botgenix billing now uses Razorpay.",
    410,
    "STRIPE_DISABLED"
  );
};
