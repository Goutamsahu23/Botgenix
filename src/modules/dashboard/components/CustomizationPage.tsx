import { AppearanceSection } from "./sections/AppearanceSection";
import { CustomizationFooterSection } from "./sections/CustomizationFooterSection";
import { CustomizationHeaderSection } from "./sections/CustomizationHeaderSection";
import { LivePreviewSection } from "./sections/LivePreviewSection";
import { PersonalitySection } from "./sections/PersonalitySection";

export function CustomizationPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-6 p-6 lg:gap-8 lg:p-8">
        <CustomizationHeaderSection />

        <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <div className="flex flex-col gap-6">
            <AppearanceSection />
            <PersonalitySection />
          </div>
          <LivePreviewSection />
        </div>
      </div>

      <CustomizationFooterSection />
    </div>
  );
}
