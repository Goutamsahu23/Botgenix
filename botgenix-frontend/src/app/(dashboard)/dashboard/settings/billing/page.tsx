import { BrandLoader } from "@/components/BrandLoader";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BillingPage } from "@/modules/dashboard/components/BillingPage";

export const metadata: Metadata = {
  title: "Billing | Botgenix",
};

export default function SettingsBillingRoute() {
  return (
    <Suspense fallback={<BrandLoader label="Loading billing…" className="min-h-[40vh] p-8 text-neutral-500" />}>
      <BillingPage />
    </Suspense>
  );
}
