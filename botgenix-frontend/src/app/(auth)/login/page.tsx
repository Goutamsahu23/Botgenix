import type { Metadata } from "next";
import { LoginPage } from "@/modules/auth";

export const metadata: Metadata = {
  title: "Sign in | Botgenix",
  description: "Sign in to your Botgenix workspace.",
};

export default function LoginRoute() {
  return <LoginPage />;
}
