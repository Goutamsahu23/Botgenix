import type { Metadata } from "next";
import { RegisterOrganizationPage } from "@/modules/auth";

export const metadata: Metadata = {
  title: "Set up workspace | Botgenix",
  description: "Register your organization and personalize your Botgenix workspace.",
};

export default function RegisterOrganizationRoute() {
  return <RegisterOrganizationPage />;
}
