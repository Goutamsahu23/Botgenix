import type { Metadata } from "next";
import { JoinWorkspacePage } from "@/modules/auth/components/JoinWorkspacePage";

export const metadata: Metadata = {
  title: "Join workspace",
  robots: { index: false, follow: false },
};

export default function JoinRoute() {
  return <JoinWorkspacePage />;
}
