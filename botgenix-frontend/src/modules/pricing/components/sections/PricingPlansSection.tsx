"use client";

import { BrandLoader } from "@/components/BrandLoader";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { billingApi } from "@/lib/api";
import type { Plan } from "@/lib/api/types";
import { openRazorpayCheckout } from "@/lib/payments/razorpay";
import { QuestionsCtaSection } from "./QuestionsCtaSection";

const fallbackPlans: Plan[] = [
  { id: "free", slug: "free", name: "Free", description: "For trying Botgenix and small personal projects.", maxBots: 1, maxDocuments: 5, maxMessages: 100, maxStorageBytes: 50 * 1024 ** 2, price: 0, currency: "usd", interval: "month", stripeProductId: null, stripePriceId: null, isActive: true, sortOrder: 0, createdAt: "" },
  { id: "pro", slug: "pro", name: "Pro", description: "For growing products and professional teams.", maxBots: 5, maxDocuments: 50, maxMessages: 5000, maxStorageBytes: 5 * 1024 ** 3, price: 29, currency: "usd", interval: "month", stripeProductId: null, stripePriceId: null, isActive: true, sortOrder: 1, createdAt: "" },
  { id: "business", slug: "business", name: "Business", description: "For high-volume teams that need more capacity.", maxBots: 20, maxDocuments: 200, maxMessages: 50000, maxStorageBytes: 50 * 1024 ** 3, price: 99, currency: "usd", interval: "month", stripeProductId: null, stripePriceId: null, isActive: true, sortOrder: 2, createdAt: "" },
];

function storage(bytes: number) {
  return bytes >= 1024 ** 3 ? `${bytes / 1024 ** 3} GB storage` : `${Math.round(bytes / 1024 ** 2)} MB storage`;
}

export function PricingPlansSection() {
  const { user } = useAuth();
  const { currentOrgId } = useOrg();
  const [plans, setPlans] = useState<Plan[]>(fallbackPlans);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    billingApi.listPlans()
      .then((result) => {
        const supported = result
          .filter((plan) => plan.isActive && ["free", "pro", "business"].includes(plan.slug.toLowerCase()))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        if (supported.length) setPlans(supported);
      })
      .catch(() => {
        // Static limits remain visible if public plan loading is unavailable.
      });
  }, []);

  async function startCheckout(plan: Plan) {
    if (!user || !currentOrgId) {
      window.location.assign("/signup");
      return;
    }
    setWorking(plan.id);
    setError("");
    try {
      const result = await billingApi.checkout(plan.id, currentOrgId);
      if (!result.keyId || !result.orderId) {
        throw new Error("Checkout is unavailable.");
      }

      await openRazorpayCheckout({
        key: result.keyId,
        amount: result.amount,
        currency: result.currency,
        name: "Botgenix",
        description: `${result.planName} plan`,
        order_id: result.orderId,
        prefill: {
          email: user.email,
          name: user.name,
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
              window.location.assign("/dashboard/settings/billing?checkout=success");
            } catch (reason) {
              setError(
                reason instanceof Error
                  ? reason.message
                  : "Payment received but verification failed.",
              );
              setWorking("");
            }
          })();
        },
        modal: {
          ondismiss: () => setWorking(""),
        },
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to start checkout.");
      setWorking("");
    }
  }

  return (
    <>
      <section className="bg-surface pt-16 pb-10 text-center lg:pt-24">
        <div className="mx-auto max-w-3xl px-6">
          <p className="text-label-sm font-semibold tracking-wider text-primary-500 uppercase">Simple monthly pricing</p>
          <h1 className="mt-4 font-headline text-headline-md text-neutral-900 lg:text-headline-lg">
            A plan that grows with your AI support
          </h1>
          <p className="mt-4 text-body-lg text-neutral-500">No annual contracts or hidden usage credits. Upgrade whenever you need more capacity.</p>
        </div>
      </section>

      <section className="bg-surface pb-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          {error && <div className="mx-auto mb-6 max-w-2xl rounded-xl border border-red-200 bg-red-50 p-4 text-center text-body-sm text-red-700">{error}</div>}
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              const highlighted = plan.slug.toLowerCase() === "pro";
              const free = plan.price === 0 || plan.slug.toLowerCase() === "free";
              return (
                <article key={plan.id} className={`relative flex flex-col rounded-2xl border bg-surface p-6 shadow-sm sm:p-8 ${highlighted ? "border-primary-500 shadow-md" : "border-neutral-200"}`}>
                  {highlighted && <span className="absolute -top-px right-6 rounded-b-lg bg-primary-500 px-3 py-1 text-label-sm font-semibold tracking-wider text-white uppercase">Most popular</span>}
                  <h2 className="font-headline text-title-lg text-neutral-900">{plan.name}</h2>
                  <p className="mt-2 min-h-12 text-body-md text-neutral-500">{plan.description}</p>
                  <p className="mt-6 font-headline text-headline-md text-neutral-900">
                    ${plan.price}<span className="text-body-md font-normal text-neutral-400">/mo</span>
                  </p>
                  <div className="my-6 h-px bg-neutral-100" />
                  <ul className="flex-1 space-y-3 text-body-md text-neutral-700">
                    <li>✓ {plan.maxBots.toLocaleString()} {plan.maxBots === 1 ? "bot" : "bots"}</li>
                    <li>✓ {plan.maxDocuments.toLocaleString()} documents</li>
                    <li>✓ {plan.maxMessages.toLocaleString()} messages / month</li>
                    <li>✓ {storage(plan.maxStorageBytes)}</li>
                    <li>{free ? "Default bot appearance" : "✓ Business logo, custom colors, and welcome message"}</li>
                  </ul>
                  {free ? (
                    <Link href="/signup" className="btn btn-secondary mt-8 w-full py-3 text-center">Get started free</Link>
                  ) : (
                    <button className={`btn mt-8 w-full py-3 ${highlighted ? "btn-primary" : "btn-secondary"}`} disabled={working === plan.id} onClick={() => void startCheckout(plan)}>
                      {working === plan.id ? <BrandLoader label="Opening Razorpay…" size="small" inline /> : user && currentOrgId ? `Choose ${plan.name}` : "Get started"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <QuestionsCtaSection />
    </>
  );
}
