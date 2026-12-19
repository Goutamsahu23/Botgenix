import type { Metadata } from "next";
import { CallbacksPage } from "@/modules/dashboard/components/CallbacksPage";

export const metadata: Metadata = { title: "Callbacks" };

export default function CallbacksRoute() {
  return <CallbacksPage />;
}
