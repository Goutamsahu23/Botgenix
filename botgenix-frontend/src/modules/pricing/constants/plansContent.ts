export type PlanFeature = {
  text: string;
  included: boolean;
  checkColor?: "primary" | "tertiary";
};

export type PricingPlan = {
  id: string;
  name: string;
  description: string;
  monthlyPrice: string | null;
  annualPrice: string | null;
  customPrice?: string;
  billingNote: {
    annual: string;
    monthly: string;
  };
  features: PlanFeature[];
  cta: {
    label: string;
    href: string;
    variant: "primary" | "secondary";
  };
  highlighted?: boolean;
  badge?: string;
};

export const pricingPlansContent = {
  plans: [
    {
      id: "free",
      name: "Free",
      description: "Train your first chatbot on your own PDFs and deploy it for free.",
      monthlyPrice: "$0",
      annualPrice: "$0",
      billingNote: {
        annual: "Free forever",
        monthly: "Free forever",
      },
      features: [
        { text: "1 bot", included: true, checkColor: "primary" },
        { text: "5 PDF documents", included: true, checkColor: "primary" },
        { text: "100 messages / month", included: true, checkColor: "primary" },
        { text: "50 MB storage", included: true, checkColor: "primary" },
      ],
      cta: {
        label: "Get Started",
        href: "/signup",
        variant: "secondary",
      },
    },
    {
      id: "pro",
      name: "Pro",
      description: "For growing teams that need more bots, documents, and conversations.",
      monthlyPrice: "$29",
      annualPrice: "$29",
      billingNote: {
        annual: "Billed monthly",
        monthly: "Billed monthly",
      },
      features: [
        { text: "5 bots", included: true, checkColor: "primary" },
        { text: "50 PDF documents", included: true, checkColor: "primary" },
        { text: "5,000 messages / month", included: true, checkColor: "primary" },
        { text: "5 GB storage", included: true, checkColor: "primary" },
      ],
      cta: {
        label: "Choose Pro",
        href: "/signup",
        variant: "primary",
      },
      highlighted: true,
      badge: "Most Popular",
    },
    {
      id: "business",
      name: "Business",
      description: "Higher limits for departments and high-volume support workloads.",
      monthlyPrice: "$99",
      annualPrice: "$99",
      billingNote: {
        annual: "Billed monthly",
        monthly: "Billed monthly",
      },
      features: [
        { text: "20 bots", included: true, checkColor: "primary" },
        { text: "200 PDF documents", included: true, checkColor: "primary" },
        { text: "50,000 messages / month", included: true, checkColor: "primary" },
        { text: "50 GB storage", included: true, checkColor: "primary" },
      ],
      cta: {
        label: "Choose Business",
        href: "/signup",
        variant: "secondary",
      },
    },
  ] satisfies PricingPlan[],
} as const;
