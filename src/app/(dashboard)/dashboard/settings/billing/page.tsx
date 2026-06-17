import type { Metadata } from "next";
import { SettingsHeaderSection } from "@/modules/dashboard/components/sections/SettingsHeaderSection";
import { SettingsFooterSection } from "@/modules/dashboard/components/sections/SettingsFooterSection";

export const metadata: Metadata = {
  title: "Billing | Botgenix",
};

export default function SettingsBillingRoute() {
  return (
    <div className="flex flex-1 flex-col">
      <SettingsHeaderSection />
      <div className="flex flex-1 flex-col gap-4 p-6 lg:p-8">
        <p className="text-body-md text-neutral-500">
          Billing settings coming soon.
        </p>
      </div>
      <SettingsFooterSection />
    </div>
  );
}
