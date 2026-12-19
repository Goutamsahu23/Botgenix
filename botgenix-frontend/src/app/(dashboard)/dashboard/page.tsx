import { BrandLoader } from "@/components/BrandLoader";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardPage } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Dashboard | Botgenix",
  description: "Manage your AI chatbots and workspace analytics.",
};

export default function DashboardRoute() {
  return (
    <Suspense fallback={<BrandLoader label="Loading dashboard…" className="min-h-[40vh] p-8 text-neutral-500" />}>
      <DashboardPage />
    </Suspense>
  );
}
