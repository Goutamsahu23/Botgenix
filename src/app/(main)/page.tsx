import type { Metadata } from "next";
import { LandingPage } from "@/modules/landing";

export const metadata: Metadata = {
  title: "Botgenix — Turn your business knowledge into a smart AI assistant",
  description:
    "Automate customer support and answer queries instantly with a custom chatbot trained on your own documents, websites, and FAQs.",
};

export default function Home() {
  return <LandingPage />;
}
