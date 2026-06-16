import { BotCardsSection } from "./sections/BotCardsSection";
import { DashboardHeaderSection } from "./sections/DashboardHeaderSection";
import { StatsSection } from "./sections/StatsSection";

export function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:gap-8 lg:p-8">
      <DashboardHeaderSection />
      <StatsSection />
      <BotCardsSection />
    </div>
  );
}
