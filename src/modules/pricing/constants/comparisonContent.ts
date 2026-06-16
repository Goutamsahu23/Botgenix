export type ComparisonColumn = {
  id: string;
  label: string;
  highlighted?: boolean;
};

export type ComparisonRow = {
  feature: string;
  values: Record<string, string | boolean>;
};

export const comparisonContent = {
  heading: "Detailed Feature Comparison",
  columns: [
    { id: "free", label: "Free" },
    { id: "starter", label: "Starter" },
    { id: "pro", label: "Pro", highlighted: true },
    { id: "business", label: "Business" },
    { id: "enterprise", label: "Enterprise" },
  ],
  rows: [
    {
      feature: "Monthly AI Credits",
      values: {
        free: "1,000",
        starter: "10,000",
        pro: "100,000",
        business: "500,000",
        enterprise: "Unlimited",
      },
    },
    {
      feature: "Simultaneous Projects",
      values: {
        free: "1",
        starter: "3",
        pro: "Unlimited",
        business: "Unlimited",
        enterprise: "Unlimited",
      },
    },
    {
      feature: "API Latency",
      values: {
        free: "Standard",
        starter: "Standard",
        pro: "Low Latency",
        business: "Low Latency",
        enterprise: "Ultra Low",
      },
    },
    {
      feature: "Analytics",
      values: {
        free: false,
        starter: false,
        pro: true,
        business: true,
        enterprise: true,
      },
    },
    {
      feature: "Custom Webhooks",
      values: {
        free: false,
        starter: false,
        pro: false,
        business: true,
        enterprise: true,
      },
    },
    {
      feature: "SLA Support",
      values: {
        free: false,
        starter: false,
        pro: false,
        business: false,
        enterprise: true,
      },
    },
  ] satisfies ComparisonRow[],
} as const;
