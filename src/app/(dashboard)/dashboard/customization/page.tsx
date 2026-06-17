import type { Metadata } from "next";
import { CustomizationPage } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Bot Customization | Botgenix",
  description: "Define your bot's personality and visual identity.",
};

export default function CustomizationRoute() {
  return <CustomizationPage />;
}
