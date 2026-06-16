import type { Metadata } from "next";
import { DashboardPage } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Dashboard | Botgenix",
  description: "Manage your AI chatbots and workspace analytics.",
};

export default function DashboardRoute() {
  return <DashboardPage />;
}
