import type { Metadata } from "next";
import { LandingPage } from "@/modules/landing";

export const metadata: Metadata = {
  title: "Botgenix — Your business answers itself",
  description:
    "Upload your PDFs, train a helpful chatbot on your business knowledge, and deploy a brandable support widget to your website in minutes.",
};

export default function Home() {
  return <LandingPage />;
}
