import { analyticsContent } from "../../constants/analyticsContent";
import { AnalyticsMetricCard } from "../ui/AnalyticsMetricCard";

export function AnalyticsMetricsSection() {
  const { metrics } = analyticsContent;

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <AnalyticsMetricCard
          key={metric.id}
          label={metric.label}
          value={metric.value}
          variant={metric.variant}
          trend={"trend" in metric ? metric.trend : undefined}
          highlight={"highlight" in metric ? metric.highlight : undefined}
          subtext={"subtext" in metric ? metric.subtext : undefined}
        />
      ))}
    </section>
  );
}
