import Link from "next/link";
import { CheckIcon, XCircleIcon } from "@/lib/icons";
import type { PlanFeature, PricingPlan } from "../../constants/plansContent";

type PricingFeatureListProps = {
  features: readonly PlanFeature[];
};

export function PricingFeatureList({ features }: PricingFeatureListProps) {
  return (
    <ul className="space-y-3">
      {features.map((feature) => {
        const checkColorClass =
          feature.checkColor === "tertiary"
            ? "text-tertiary-500"
            : "text-primary-500";

        return (
          <li
            key={feature.text}
            className={`flex items-start gap-2.5 text-body-md ${
              feature.included ? "text-neutral-700" : "text-neutral-400"
            }`}
          >
            {feature.included ? (
              <CheckIcon className={`mt-0.5 shrink-0 ${checkColorClass}`} />
            ) : (
              <XCircleIcon className="mt-0.5 shrink-0 text-neutral-300" />
            )}
            {feature.text}
          </li>
        );
      })}
    </ul>
  );
}

type PricingCardProps = {
  plan: PricingPlan;
  isAnnual: boolean;
};

export function PricingCard({ plan, isAnnual }: PricingCardProps) {
  const price =
    plan.customPrice ??
    (isAnnual ? plan.annualPrice : plan.monthlyPrice) ??
    plan.customPrice;
  const billingNote = isAnnual
    ? plan.billingNote.annual
    : plan.billingNote.monthly;

  return (
    <article
      className={`relative flex flex-col rounded-2xl border bg-surface p-6 shadow-sm sm:p-8 ${
        plan.highlighted
          ? "border-primary-500 shadow-md"
          : "border-neutral-200/80"
      }`}
    >
      {plan.badge ? (
        <span className="absolute -top-px right-6 rounded-b-lg bg-primary-500 px-3 py-1 text-label-sm font-semibold tracking-wider text-white uppercase">
          {plan.badge}
        </span>
      ) : null}

      <div>
        <h3 className="font-headline text-title-lg text-neutral-900">
          {plan.name}
        </h3>
        <p className="mt-2 text-body-md text-neutral-500">{plan.description}</p>
      </div>

      <div className="mt-6">
        {plan.customPrice ? (
          <p className="font-headline text-headline-md text-neutral-900">
            {plan.customPrice}
          </p>
        ) : (
          <p className="flex items-baseline gap-1">
            <span className="font-headline text-headline-md text-neutral-900">
              {price}
            </span>
            <span className="text-body-md text-neutral-400">/mo</span>
          </p>
        )}
        <p className="mt-1 text-body-sm text-neutral-400">{billingNote}</p>
      </div>

      <div className="my-6 h-px bg-neutral-100" />

      <PricingFeatureList features={plan.features} />

      <Link
        href={plan.cta.href}
        className={`btn mt-8 w-full py-3 ${
          plan.cta.variant === "primary" ? "btn-primary" : "btn-secondary"
        }`}
      >
        {plan.cta.label}
      </Link>
    </article>
  );
}
