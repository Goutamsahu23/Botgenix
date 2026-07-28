import type { Metadata } from "next";
import { DeployPage } from "@/modules/dashboard/components/DeployPage";

export const metadata: Metadata = {
  title: "Deploy | Botgenix",
};

export default function DeployRoute() {
  return <DeployPage />;
}
