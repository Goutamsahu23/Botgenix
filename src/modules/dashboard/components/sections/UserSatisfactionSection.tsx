import { analyticsContent } from "../../constants/analyticsContent";
import { SatisfactionGauge } from "../ui/SatisfactionGauge";

export function UserSatisfactionSection() {
  const { satisfaction } = analyticsContent;

  return (
    <section className="rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm lg:p-6">
      <h2 className="font-headline text-title-md text-neutral-900">
        {satisfaction.title}
      </h2>

      <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row sm:items-center">
        <SatisfactionGauge
          score={satisfaction.score}
          scoreLabel={satisfaction.scoreLabel}
        />

        <div className="w-full flex-1 space-y-4">
          {satisfaction.breakdown.map((item) => (
            <div key={item.label}>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-body-sm text-neutral-600">{item.label}</span>
                <span className="text-body-sm font-medium text-neutral-900">
                  {item.value}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.value}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
