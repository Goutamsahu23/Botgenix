import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardPage } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Dashboard | Botgenix",
  description: "Manage your AI chatbots and workspace analytics.",
};

export default function DashboardRoute() {
  return (
    <Suspense fallback={<p className="p-8 text-neutral-500">Loading dashboard…</p>}>
      <DashboardPage />
    </Suspense>
  );
}
