import { apiFetch } from "./client";
import type { Plan, SubscriptionSummary } from "./types";

export const listPlans = () =>
  apiFetch<Plan[]>("/api/v1/billing/plans", { auth: false });

export const getSubscription = (orgId: string) =>
  apiFetch<SubscriptionSummary>("/api/v1/billing/subscription", { orgId });

export const checkout = (planId: string, orgId: string) =>
  apiFetch<{ url: string | null; sessionId: string }>(
    "/api/v1/billing/checkout",
    { method: "POST", body: { planId }, orgId },
  );

export const portal = (orgId: string) =>
  apiFetch<{ url: string }>("/api/v1/billing/portal", {
    method: "POST",
    orgId,
  });
