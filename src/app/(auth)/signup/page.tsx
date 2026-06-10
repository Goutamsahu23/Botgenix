import type { Metadata } from "next";
import { SignupPage } from "@/modules/auth";

export const metadata: Metadata = {
  title: "Sign up | Botgenix",
  description: "Create your Botgenix workspace and start building with AI.",
};

export default function SignupRoute() {
  return <SignupPage />;
}
