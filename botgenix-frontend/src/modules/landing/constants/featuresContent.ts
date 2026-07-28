export type FeatureIconKey = "database" | "clock" | "network" | "sparkle";
export type SourceTagIconKey = "fileText" | "globe" | "helpCircle";

export const featuresContent = {
  heading: "Unleash the full potential of your knowledge",
  description:
    "Stop repeating yourself. Our AI learns your business once and delivers perfectly accurate answers forever.",
  sourceTags: [
    { label: "PDFs", icon: "fileText" satisfies SourceTagIconKey },
    { label: "Websites", icon: "globe" satisfies SourceTagIconKey },
    { label: "FAQs", icon: "helpCircle" satisfies SourceTagIconKey },
  ],
  cards: [
    {
      id: "trained-on-data",
      icon: "database" satisfies FeatureIconKey,
      colSpan: 6,
      iconWrapperClassName: "bg-tertiary-50",
      iconClassName: "text-tertiary-500",
      title: "Trained on Your Data",
      description:
        "Upload PDFs, CSVs, or just paste your website URL. Our engine scrapes and organizes your data into a cohesive knowledge base instantly.",
      footer: "sourceTags",
    },
    {
      id: "automation",
      icon: "clock" satisfies FeatureIconKey,
      colSpan: 4,
      iconWrapperClassName: "bg-secondary-50",
      iconClassName: "text-secondary-500",
      title: "24/7 Automation",
      description:
        "Your business never sleeps. Provide instant, accurate support to customers in any time zone, any day of the year without human intervention.",
      footer: "responseTime",
    },
    {
      id: "leads",
      icon: "network" satisfies FeatureIconKey,
      colSpan: 4,
      iconWrapperClassName: "bg-tertiary-50",
      iconClassName: "text-tertiary-500",
      title: "Capture Leads & Engage",
      description:
        "Turn casual browsers into qualified leads. Collect emails and schedule meetings directly within the chat interface.",
      footer: "conversion",
    },
    {
      id: "no-code",
      icon: "sparkle" satisfies FeatureIconKey,
      colSpan: 6,
      iconWrapperClassName: "bg-secondary-50",
      iconClassName: "text-secondary-500",
      title: "Simple & No-Code",
      description:
        "Build your first bot in minutes. No coding skills required. Just point, click, and deploy to your site with a single line of script.",
      footer: "dashboard",
    },
  ],
  responseTime: {
    label: "Average Response Time",
    value: "1.2 Seconds",
  },
  conversion: {
    label: "Conversion Rate Increase:",
    value: "+45%",
    progress: 80,
  },
} as const;
