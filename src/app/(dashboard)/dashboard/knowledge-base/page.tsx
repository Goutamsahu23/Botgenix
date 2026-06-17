import type { Metadata } from "next";
import { KnowledgeBasePage } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Knowledge Base | Botgenix",
  description: "Train your AI with documents, websites, and curated Q&A.",
};

export default function KnowledgeBaseRoute() {
  return <KnowledgeBasePage />;
}
