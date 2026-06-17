import type { Metadata } from "next";
import { SettingsPage } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Workspace Settings | Botgenix",
  description: "Manage your profile, organization, and workspace preferences.",
};

export default function SettingsRoute() {
  return <SettingsPage />;
}
