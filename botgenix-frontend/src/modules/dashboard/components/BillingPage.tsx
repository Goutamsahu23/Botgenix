"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { billingApi } from "@/lib/api";
import type { Plan, SubscriptionSummary } from "@/lib/api/types";
import { openRazorpayCheckout } from "@/lib/payments/razorpay";
import { SettingsFooterSection } from "./sections/SettingsFooterSection";
import { SettingsHeaderSection } from "./sections/SettingsHeaderSection";

function formatBytes(bytes: number) {
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

export function BillingPage() {
  const { user } = useAuth();
  const { currentOrgId, loading: orgLoading } = useOrg();
  const searchParams = useSearchParams();
  const [summary, setSummary] = useState<SubscriptionSummary | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    if (!currentOrgId) return;
    setLoading(true);
    setError("");
    try {
      const [nextSummary, nextPlans] = await Promise.all([
        billingApi.getSubscription(currentOrgId),
        billingApi.listPlans(),
      ]);
      setSummary(nextSummary);
      setPlans(
        nextPlans
          .filter((plan) => plan.isActive)
          .sort((a, b) => a.sortOrder - b.sortOrder),
      );
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Unable to load billing.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentOrgId]);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  async function checkout(planId: string) {
    if (!currentOrgId) return;
    setWorking(planId);
    setError("");
    setSuccess("");
    try {
      const result = await billingApi.checkout(planId, currentOrgId);
      if (!result.keyId || !result.orderId) {
        throw new Error("Checkout is unavailable for this plan.");
      }

      await openRazorpayCheckout({
        key: result.keyId,
        amount: result.amount,
        currency: result.currency,
        name: "Botgenix",
        description: `${result.planName} plan`,
        order_id: result.orderId,
        prefill: {
          email: user?.email,
          name: user?.name,
        },
        theme: { color: "#4361EE" },
        handler: (response) => {
          void (async () => {
            try {
              await billingApi.verifyPayment(
                {
                  planId: result.planId,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                },
                currentOrgId,
              );
              setSuccess("Payment successful. Your plan is now active.");
              await load();
            } catch (reason) {
              setError(
                reason instanceof Error
                  ? reason.message
                  : "Payment received but verification failed.",
              );
            } finally {
              setWorking("");
            }
          })();
        },
        modal: {
          ondismiss: () => setWorking(""),
        },
      });
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Unable to start checkout.",
      );
      setWorking("");
    }
  }

  async function openPortal() {
    if (!currentOrgId) return;
    setWorking("portal");
    try {
      const result = await billingApi.portal(currentOrgId);
      window.location.assign(result.url);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Unable to open billing portal.",
      );
      setWorking("");
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <SettingsHeaderSection />
      <div className="workspace-page flex flex-1 flex-col gap-6 lg:gap-7">
        <div className="workspace-heading">
          <h1 className="font-headline text-headline-sm text-neutral-900">
            Billing
          </h1>
          <p className="mt-1 text-body-md text-neutral-500">
            Manage your plan and monitor organization usage.
          </p>
        </div>

        {searchParams.get("checkout") === "success" && (
          <Banner tone="success">
            Checkout succeeded. Your subscription will update shortly.
          </Banner>
        )}
        {searchParams.get("checkout") === "cancel" && (
          <Banner tone="neutral">
            Checkout was canceled. Your plan has not changed.
          </Banner>
        )}
        {success && <Banner tone="success">{success}</Banner>}
        {error && <Banner tone="error">{error}</Banner>}

        {orgLoading || loading ? (
          <BrandLoader label="Loading billing details…" className="p-12 text-neutral-500" />
        ) : !currentOrgId ? (
          <State>Select an organization to manage billing.</State>
        ) : summary ? (
          <>
            <section className="workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm lg:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-label-sm font-semibold tracking-wider text-primary-500 uppercase">
                    Current plan
                  </p>
                  <h2 className="mt-1 font-headline text-title-lg text-neutral-900">
                    {summary.limits.planName}
                  </h2>
                  <p className="text-body-sm text-neutral-500">
                    {summary.limits.status.replace("_", " ")} · Renews{" "}
                    {new Date(
                      summary.limits.currentPeriodEnd,
                    ).toLocaleDateString()}
                  </p>
                </div>
                {summary.subscription?.stripeSubscriptionId && (
                  <button
                    className="btn btn-secondary px-5 py-2.5"
                    onClick={() => void openPortal()}
                    disabled={working === "portal"}
                  >
                    {working === "portal" ? <BrandLoader label="Opening…" size="small" inline /> : "Manage subscription"}
                  </button>
                )}
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Usage
                  label="Bots"
                  value={summary.usage.bots}
                  max={summary.limits.maxBots}
                />
                <Usage
                  label="Documents"
                  value={summary.usage.documents}
                  max={summary.limits.maxDocuments}
                />
                <Usage
                  label="Messages"
                  value={summary.usage.messages}
                  max={summary.limits.maxMessages}
                />
                <Usage
                  label="Storage"
                  value={summary.usage.storageBytes}
                  max={summary.limits.maxStorageBytes}
                  bytes
                />
              </div>
            </section>

            <section>
              <h2 className="font-headline text-title-md text-neutral-900">
                Available plans
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {plans.map((plan) => {
                  const current =
                    plan.id === summary.limits.planId ||
                    plan.slug === summary.limits.planSlug;
                  return (
                    <article
                      key={plan.id}
                      className={`rounded-2xl border bg-surface p-5 shadow-sm ${
                        current ? "border-primary-400" : "border-border"
                      }`}
                    >
                      <h3 className="font-headline text-title-md text-neutral-900">
                        {plan.name}
                      </h3>
                      <p className="mt-2 text-body-sm text-neutral-500">
                        {plan.description}
                      </p>
                      <p className="mt-5 font-headline text-headline-sm text-neutral-900">
                        {plan.price === 0 ? "₹0" : `₹${plan.price}`}
                        <span className="text-body-sm font-normal text-neutral-400">
                          /mo
                        </span>
                      </p>
                      <button
                        className={`btn mt-5 w-full py-2.5 ${
                          current ? "btn-secondary" : "btn-primary"
                        }`}
                        disabled={
                          current || working === plan.id || plan.price === 0
                        }
                        onClick={() => void checkout(plan.id)}
                      >
                        {current
                          ? "Current plan"
                          : working === plan.id
                            ? <BrandLoader label="Opening Razorpay…" size="small" inline />
                            : plan.price === 0
                              ? "Free plan"
                              : "Upgrade"}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        ) : null}
      </div>
      <SettingsFooterSection />
    </div>
  );
}

function Usage({
  label,
  value,
  max,
  bytes = false,
}: {
  label: string;
  value: number;
  max: number;
  bytes?: boolean;
}) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const display = bytes
    ? `${formatBytes(value)} / ${formatBytes(max)}`
    : `${value.toLocaleString()} / ${max.toLocaleString()}`;
  return (
    <div>
      <div className="flex justify-between text-body-sm">
        <span className="font-medium text-neutral-700">{label}</span>
        <span className="text-neutral-500">{display}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100">
        <div
          className="h-full rounded-full bg-primary-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function Banner({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "success" | "neutral" | "error";
}) {
  const colors =
    tone === "success"
      ? "border-green-200 bg-green-50 text-green-700"
      : tone === "error"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-neutral-200 bg-neutral-50 text-neutral-700";
  return (
    <div className={`rounded-xl border p-4 text-body-sm ${colors}`}>
      {children}
    </div>
  );
}

function State({ children }: { children: React.ReactNode }) {
  return (
    <div className="workspace-panel rounded-2xl border border-border bg-surface p-12 text-center text-body-md text-neutral-500">
      {children}
    </div>
  );
}
