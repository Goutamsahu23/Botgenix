import { AnalyticsHeaderSection } from "./sections/AnalyticsHeaderSection";
import { AnalyticsMetricsSection } from "./sections/AnalyticsMetricsSection";
import { PerformanceOverviewSection } from "./sections/PerformanceOverviewSection";
import { RecentLeadsSection } from "./sections/RecentLeadsSection";
import { SentimentAnalysisSection } from "./sections/SentimentAnalysisSection";
import { TopQueriesSection } from "./sections/TopQueriesSection";
import { UserSatisfactionSection } from "./sections/UserSatisfactionSection";

export function AnalyticsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:gap-8 lg:p-8">
      <AnalyticsHeaderSection />
      <AnalyticsMetricsSection />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-8">
        <PerformanceOverviewSection />
        <TopQueriesSection />
      </div>

      <RecentLeadsSection />

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <UserSatisfactionSection />
        <SentimentAnalysisSection />
      </div>
    </div>
  );
}
