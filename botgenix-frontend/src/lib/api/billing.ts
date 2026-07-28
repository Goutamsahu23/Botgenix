import { apiFetch } from "./client";
import type { Plan, SubscriptionSummary } from "./types";

export type CheckoutSession = {
  keyId: string | null;
  orderId: string;
  amount: number;
  currency: string;
  planId: string;
  planName: string;
  url: string | null;
  sessionId: string;
};

export type VerifyPaymentInput = {
  planId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};

export const listPlans = () =>
  apiFetch<Plan[]>("/api/v1/billing/plans", { auth: false });

export const getSubscription = (orgId: string) =>
  apiFetch<SubscriptionSummary>("/api/v1/billing/subscription", { orgId });

export const checkout = (planId: string, orgId: string) =>
  apiFetch<CheckoutSession>("/api/v1/billing/checkout", {
    method: "POST",
    body: { planId },
    orgId,
  });

export const verifyPayment = (input: VerifyPaymentInput, orgId: string) =>
  apiFetch<{ subscription: unknown; plan: Plan }>(
    "/api/v1/billing/verify-payment",
    { method: "POST", body: input, orgId },
  );

export const portal = (orgId: string) =>
  apiFetch<{ url: string }>("/api/v1/billing/portal", {
    method: "POST",
    orgId,
  });
