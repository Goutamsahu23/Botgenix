import { analyticsContent } from "../../constants/analyticsContent";
import { PerformanceChart } from "../ui/PerformanceChart";

export function PerformanceOverviewSection() {
  const { performance } = analyticsContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <div className="mb-1">
        <h2 className="font-headline text-title-md text-neutral-900">
          {performance.title}
        </h2>
        <p className="mt-1 text-body-sm text-neutral-400">
          {performance.subtitle}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        {performance.legend.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-body-sm text-neutral-500">{item.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <PerformanceChart
          days={performance.days}
          convosData={performance.convosData}
          resolvedData={performance.resolvedData}
          convosColor={performance.legend[0].color}
          resolvedColor={performance.legend[1].color}
        />
      </div>
    </section>
  );
}
