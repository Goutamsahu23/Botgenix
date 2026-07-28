import type { Metadata } from "next";
import { TeamPage } from "@/modules/dashboard/components/TeamPage";

export const metadata: Metadata = {
  title: "Team | Botgenix",
};

export default function SettingsTeamRoute() {
  return <TeamPage />;
}
