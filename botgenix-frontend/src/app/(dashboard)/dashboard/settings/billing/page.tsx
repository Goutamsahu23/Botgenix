import type { Metadata } from "next";
import { Suspense } from "react";
import { BillingPage } from "@/modules/dashboard/components/BillingPage";

export const metadata: Metadata = {
  title: "Billing | Botgenix",
};

export default function SettingsBillingRoute() {
  return (
    <Suspense fallback={<div className="p-8 text-neutral-500">Loading billing…</div>}>
      <BillingPage />
    </Suspense>
  );
}
