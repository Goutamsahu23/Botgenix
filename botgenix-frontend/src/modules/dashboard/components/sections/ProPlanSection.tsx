"use client";

import { BrandLoader } from "@/components/BrandLoader";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AwardIcon } from "@/lib/icons";
import { useOrg } from "@/components/providers/OrgProvider";
import { billingApi } from "@/lib/api";
import type { SubscriptionSummary } from "@/lib/api/types";

function formatPrice(price: number) {
  if (price <= 0) return "$0";
  return `$${price}`;
}

export function ProPlanSection() {
  const { currentOrgId } = useOrg();
  const [summary, setSummary] = useState<SubscriptionSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentOrgId) {
      queueMicrotask(() => setLoading(false));
      return;
    }

    let active = true;
    queueMicrotask(() => {
      if (active) setLoading(true);
    });

    billingApi
      .getSubscription(currentOrgId)
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch(() => {
        if (active) setSummary(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentOrgId]);

  const planName = summary?.limits.planName ?? "Free";
  const planSlug = summary?.limits.planSlug?.toLowerCase() ?? "free";
  const isFree = planSlug === "free";
  const priceLabel = loading
    ? "…"
    : isFree
      ? "$0"
      : formatPrice(
          summary?.subscription?.plan.price ??
            (planSlug === "pro" ? 29 : planSlug === "business" ? 99 : 0),
        );

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 p-5 text-white shadow-sm lg:p-6">
      <AwardIcon className="pointer-events-none absolute -right-2 -bottom-2 text-white/10" />

      <p className="text-label-sm font-semibold tracking-wider text-white/70 uppercase">
        Current plan
      </p>
      <h2 className="mt-1 font-headline text-title-lg">
        {loading ? <BrandLoader label="Loading…" size="small" inline /> : `${planName} Plan`}
      </h2>
      <p className="mt-2 text-body-sm text-white/80">
        {isFree
          ? "You're on the Free plan. Upgrade anytime for more bots, documents, and messages."
          : "Manage payment methods and renewals in billing."}
      </p>

      <p className="mt-6 font-headline text-headline-md">
        {priceLabel}
        <span className="text-body-md font-normal text-white/70">/mo</span>
      </p>

      <Link
        href="/dashboard/settings/billing"
        className="mt-4 inline-flex rounded-xl bg-white px-4 py-2.5 text-body-sm font-medium text-primary-500 transition-colors hover:bg-white/90"
      >
        {isFree ? "View plans" : "Manage billing"}
      </Link>
    </section>
  );
}
