import { SparkleIcon } from "@/lib/icons";
import type { MetricVariant } from "../../constants/analyticsContent";

type AnalyticsMetricCardProps = {
  label: string;
  value: string;
  variant: MetricVariant;
  trend?: { value: string; positive: boolean };
  highlight?: string;
  subtext?: string;
};

export function AnalyticsMetricCard({
  label,
  value,
  variant,
  trend,
  highlight,
  subtext,
}: AnalyticsMetricCardProps) {
  const isSentiment = variant === "sentiment";

  return (
    <article
      className={`rounded-2xl border bg-surface p-5 shadow-sm ${
        isSentiment
          ? "border-l-4 border-l-tertiary-500 border-neutral-100"
          : "border-neutral-100"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
          {label}
        </p>
        {variant === "trend" && trend ? (
          <span
            className={`rounded-md px-2 py-0.5 text-label-sm font-semibold ${
              trend.positive
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {trend.value}
          </span>
        ) : null}
        {variant === "highlight" && highlight ? (
          <span className="text-body-sm font-medium text-primary-500">
            {highlight}
          </span>
        ) : null}
        {isSentiment ? (
          <SparkleIcon className="size-4 text-tertiary-500" />
        ) : null}
      </div>
      <p className="mt-3 font-headline text-headline-sm text-neutral-900">
        {value}
      </p>
      {subtext ? (
        <p className="mt-1 text-body-sm text-neutral-400">{subtext}</p>
      ) : null}
    </article>
  );
}
