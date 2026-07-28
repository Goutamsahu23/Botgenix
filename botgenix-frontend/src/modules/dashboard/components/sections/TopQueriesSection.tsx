import { analyticsContent } from "../../constants/analyticsContent";
import { AnalyticsInsightCard } from "../ui/AnalyticsInsightCard";

export function TopQueriesSection() {
  const { topQueries } = analyticsContent;

  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
        <h2 className="font-headline text-title-md text-neutral-900">
          {topQueries.title}
        </h2>

        <ul className="mt-4 flex flex-col gap-2">
          {topQueries.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-neutral-50 px-4 py-3"
            >
              <span className="min-w-0 truncate text-body-sm text-neutral-700">
                {item.question}
              </span>
              <span className="shrink-0 rounded-full bg-primary-50 px-2.5 py-1 text-label-sm font-semibold text-primary-500">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <AnalyticsInsightCard
        label={topQueries.insight.label}
        description={topQueries.insight.description}
      />
    </section>
  );
}
