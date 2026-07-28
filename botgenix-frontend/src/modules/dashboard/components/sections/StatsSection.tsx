import { dashboardContent } from "../../constants/dashboardContent";
import { statIcons } from "../iconMaps";
import { AiInsightCard } from "../ui/AiInsightCard";
import { StatMetricCard } from "../ui/StatMetricCard";

export function StatsSection() {
  const { stats, aiInsight } = dashboardContent;

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = statIcons[stat.icon];
        return (
          <StatMetricCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            trend={stat.trend}
            icon={Icon}
          />
        );
      })}
      <AiInsightCard {...aiInsight} />
    </section>
  );
}
