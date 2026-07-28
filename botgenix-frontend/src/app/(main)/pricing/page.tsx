import type { Metadata } from "next";
import { PricingPage } from "@/modules/pricing";

export const metadata: Metadata = {
  title: "Pricing | Botgenix",
  description:
    "Choose the plan that fits your AI needs. Transparent pricing with Starter, Pro, and Enterprise options.",
};

export default function PricingRoute() {
  return <PricingPage />;
}
