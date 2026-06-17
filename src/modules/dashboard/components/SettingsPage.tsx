import { OrganizationSection } from "./sections/OrganizationSection";
import { PersonalProfileSection } from "./sections/PersonalProfileSection";
import { PreferencesSection } from "./sections/PreferencesSection";
import { ProPlanSection } from "./sections/ProPlanSection";
import { SettingsFooterSection } from "./sections/SettingsFooterSection";
import { SettingsHeaderSection } from "./sections/SettingsHeaderSection";
import { SettingsIntroSection } from "./sections/SettingsIntroSection";
import { SettingsSaveBarSection } from "./sections/SettingsSaveBarSection";

export function SettingsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SettingsHeaderSection />

      <div className="flex flex-1 flex-col gap-6 p-6 lg:gap-8 lg:p-8">
        <SettingsIntroSection />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:gap-8">
          <PersonalProfileSection />
          <ProPlanSection />
        </div>

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <OrganizationSection />
          <PreferencesSection />
        </div>

        <SettingsSaveBarSection />
      </div>

      <SettingsFooterSection />
    </div>
  );
}
