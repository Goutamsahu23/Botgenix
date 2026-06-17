import type { Metadata } from "next";
import { AnalyticsPage } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Analytics & Insights | Botgenix",
  description: "Real-time performance metrics for your AI chatbots.",
};

export default function AnalyticsRoute() {
  return <AnalyticsPage />;
}
