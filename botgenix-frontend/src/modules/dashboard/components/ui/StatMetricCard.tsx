import type { ComponentType } from "react";
import type { IconProps } from "@/lib/icons";
import type { TrendDirection } from "../../constants";

type StatMetricCardProps = {
  label: string;
  value: string;
  trend: { value: string; direction: TrendDirection };
  icon: ComponentType<IconProps>;
};

export function StatMetricCard({
  label,
  value,
  trend,
  icon: Icon,
}: StatMetricCardProps) {
  const trendColor =
    trend.direction === "up" ? "text-success" : "text-destructive";

  return (
    <article className="rounded-2xl border border-neutral-200/80 bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-500">
          <Icon />
        </div>
        <span className={`text-body-sm font-medium ${trendColor}`}>
          {trend.value}
        </span>
      </div>
      <p className="mt-4 text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
        {label}
      </p>
      <p className="mt-1 font-headline text-headline-sm text-neutral-900">
        {value}
      </p>
    </article>
  );
}
