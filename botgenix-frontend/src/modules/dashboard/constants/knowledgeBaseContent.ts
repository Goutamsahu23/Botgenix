export type SourceStatus = "processed" | "parsing" | "failed";

export type CuratedSource = {
  id: string;
  title: string;
  meta: string;
  type: "document" | "website" | "manual";
  status: SourceStatus;
};

export type FaqPair = {
  id: string;
  question: string;
  answer: string;
};

export const knowledgeBaseContent = {
  header: {
    title: "Knowledge Base",
    subtitle: "Train your AI with the curated intelligence of your business.",
  },
  steps: [
    { id: "knowledge", label: "Knowledge", number: 1 },
    { id: "persona", label: "Persona", number: 2 },
    { id: "deploy", label: "Deploy", number: 3 },
  ],
  documentUpload: {
    title: "Document Upload",
    dropzone: {
      title: "Drag & drop files here",
      hint: "PDF, DOCX, TXT or CSV up to 25MB",
      browseLabel: "Browse Files",
    },
  },
  syncWebsite: {
    title: "Sync Website",
    urlLabel: "Website URL",
    urlPlaceholder: "https://example.com/docs",
    fetchLabel: "Fetch",
    hint: "Botgenix will recursively crawl up to 50 sub-pages.",
  },
  manualQa: {
    title: "Manual Q&A",
    addLabel: "Add another FAQ Pair",
  },
  curatedSources: {
    title: "Curated Sources",
    totalLabel: "TOTAL",
    sources: [
      {
        id: "pdf-1",
        title: "Product_Manu...",
        meta: "1.2 MB • Document",
        type: "document",
        status: "processed",
      },
      {
        id: "web-1",
        title: "botgenix.ai/features",
        meta: "12 Pages • Crawler",
        type: "website",
        status: "parsing",
      },
      {
        id: "faq-1",
        title: "Common FAQs",
        meta: "8 Items • Manual",
        type: "manual",
        status: "processed",
      },
    ] satisfies CuratedSource[],
  },
  insight: {
    label: "AI Insight",
    description:
      "Your knowledge base is 85% ready. Adding a pricing CSV would improve accuracy for billing questions.",
  },
  exampleFaq: {
    question: "What is the refund policy?",
    answer:
      "Customers can request a full refund within 14 days of purchase...",
  },
  footer: {
    cancelLabel: "Cancel & Save Draft",
    trainLabel: "Train AI Assistant",
  },
} as const;
