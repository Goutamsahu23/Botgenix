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
      description: "Get started with core AI tools at no cost for personal projects.",
      monthlyPrice: "$0",
      annualPrice: "$0",
      billingNote: {
        annual: "Free forever",
        monthly: "Free forever",
      },
      features: [
        { text: "1,000 AI Credits / mo", included: true, checkColor: "primary" },
        { text: "Basic API Access", included: true, checkColor: "primary" },
        { text: "Community Support", included: true, checkColor: "primary" },
        { text: "Advanced Analytics", included: false },
      ],
      cta: {
        label: "Get Started",
        href: "/signup",
        variant: "secondary",
      },
    },
    {
      id: "starter",
      name: "Starter",
      description: "Perfect for individuals and solo developers testing the waters.",
      monthlyPrice: "$19",
      annualPrice: "$15",
      billingNote: {
        annual: "Billed annually",
        monthly: "Billed monthly",
      },
      features: [
        { text: "10,000 AI Credits / mo", included: true, checkColor: "primary" },
        { text: "Standard API Access", included: true, checkColor: "primary" },
        { text: "Community Support", included: true, checkColor: "primary" },
        { text: "Advanced Analytics", included: false },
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
      description:
        "Enhanced power and collaboration for growing professional teams.",
      monthlyPrice: "$79",
      annualPrice: "$63",
      billingNote: {
        annual: "Billed annually",
        monthly: "Billed monthly",
      },
      features: [
        { text: "100,000 AI Credits / mo", included: true, checkColor: "primary" },
        { text: "Priority API Endpoints", included: true, checkColor: "primary" },
        {
          text: "Advanced Analytics Dashboard",
          included: true,
          checkColor: "primary",
        },
        { text: "Priority Email Support", included: true, checkColor: "primary" },
      ],
      cta: {
        label: "Start Free Trial",
        href: "/signup",
        variant: "primary",
      },
      highlighted: true,
      badge: "Most Popular",
    },
    {
      id: "business",
      name: "Business",
      description:
        "Advanced controls and scale for departments with high-volume AI workloads.",
      monthlyPrice: "$159",
      annualPrice: "$127",
      billingNote: {
        annual: "Billed annually",
        monthly: "Billed monthly",
      },
      features: [
        { text: "500,000 AI Credits / mo", included: true, checkColor: "primary" },
        { text: "SSO & Team Permissions", included: true, checkColor: "primary" },
        { text: "Custom Integrations", included: true, checkColor: "primary" },
        { text: "Dedicated Account Manager", included: true, checkColor: "primary" },
      ],
      cta: {
        label: "Start Free Trial",
        href: "/signup",
        variant: "secondary",
      },
    },
    {
      id: "enterprise",
      name: "Enterprise",
      description:
        "Tailored infrastructure and white-glove service for big scale.",
      monthlyPrice: null,
      annualPrice: null,
      customPrice: "Custom",
      billingNote: {
        annual: "Volume-based pricing",
        monthly: "Volume-based pricing",
      },
      features: [
        { text: "Unlimited Credits", included: true, checkColor: "tertiary" },
        {
          text: "Dedicated Infrastructure",
          included: true,
          checkColor: "tertiary",
        },
        { text: "Custom Model Training", included: true, checkColor: "tertiary" },
        { text: "24/7 Dedicated Support", included: true, checkColor: "tertiary" },
      ],
      cta: {
        label: "Contact Sales",
        href: "/contact",
        variant: "secondary",
      },
    },
  ] satisfies PricingPlan[],
} as const;
