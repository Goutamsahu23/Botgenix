export type MetricVariant = "trend" | "highlight" | "sentiment";

export type Lead = {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  email: string;
  intent: string;
  context: string;
  date: string;
};

export const analyticsContent = {
  header: {
    title: "Analytics & Insights",
    subtitle: "Real-time performance metrics for Botgenix Alpha",
    dateRange: "Last 30 Days",
    exportLabel: "Export Data",
  },
  metrics: [
    {
      id: "conversations",
      label: "Total Conversations",
      value: "12,842",
      variant: "trend" satisfies MetricVariant,
      trend: { value: "+12.5%", positive: true },
    },
    {
      id: "resolution",
      label: "Resolution Rate",
      value: "94.2%",
      variant: "trend" satisfies MetricVariant,
      trend: { value: "+3.1%", positive: true },
    },
    {
      id: "leads",
      label: "Leads Captured",
      value: "843",
      variant: "highlight" satisfies MetricVariant,
      highlight: "+42 today",
    },
    {
      id: "sentiment",
      label: "Avg. Sentiment",
      value: "Positive",
      variant: "sentiment" satisfies MetricVariant,
      subtext: "Based on 7.4k interactions",
    },
  ],
  performance: {
    title: "Performance Overview",
    subtitle: "Engagement vs Resolutions per day",
    legend: [
      { id: "convos", label: "Convos", color: "#4361EE" },
      { id: "resolved", label: "Resolved", color: "#4CC9F0" },
    ],
    days: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
    convosData: [42, 58, 65, 48, 72, 55, 68],
    resolvedData: [38, 52, 60, 44, 68, 50, 62],
  },
  topQueries: {
    title: "Top Queries",
    items: [
      { id: "q1", question: "How to upgrade plan?", count: "2.4k asks" },
      { id: "q2", question: "Integration with Slack?", count: "1.8k asks" },
      { id: "q3", question: "Refund policy details?", count: "1.2k asks" },
      { id: "q4", question: "API rate limits?", count: "940 asks" },
    ],
    insight: {
      label: "AI Insight",
      description:
        "Users are asking about Slack 40% more than last week. Consider adding a Slack Setup guide to your Knowledge Base.",
    },
  },
  leads: {
    title: "Recent Lead Captures",
    searchPlaceholder: "Search leads...",
    showing: "Showing 1-10 of 843 leads",
    viewAllLabel: "View All Leads",
    viewAllHref: "/dashboard/leads",
    rows: [
      {
        id: "lead-1",
        name: "Sarah Mitchell",
        initials: "SM",
        avatarColor: "#4361EE",
        email: "sarah.m@acmecorp.com",
        intent: "Enterprise Pricing",
        context: "Asked about volume discounts for 500+ seats",
        date: "Oct 24, 2024",
      },
      {
        id: "lead-2",
        name: "James Chen",
        initials: "JC",
        avatarColor: "#7209B7",
        email: "jchen@startup.io",
        intent: "API Integration",
        context: "Requested webhook documentation and sandbox access",
        date: "Oct 24, 2024",
      },
      {
        id: "lead-3",
        name: "Emily Rodriguez",
        initials: "ER",
        avatarColor: "#4CC9F0",
        email: "emily.r@designco.com",
        intent: "Demo Request",
        context: "Wants live walkthrough of customization features",
        date: "Oct 23, 2024",
      },
      {
        id: "lead-4",
        name: "Michael Park",
        initials: "MP",
        avatarColor: "#22C55E",
        email: "mpark@enterprise.com",
        intent: "Support Escalation",
        context: "Needs dedicated account manager for rollout",
        date: "Oct 23, 2024",
      },
    ] satisfies Lead[],
  },
  satisfaction: {
    title: "User Satisfaction",
    score: "4.8",
    scoreLabel: "SCORE",
    breakdown: [
      { label: "Excellent", value: 78, color: "#4361EE" },
      { label: "Good", value: 15, color: "#94A8F4" },
      { label: "Average", value: 5, color: "#CBD5E1" },
    ],
  },
  sentiment: {
    title: "Sentiment Analysis",
    feedback: {
      quote:
        "The bot understood my complex integration query instantly...",
    },
    takeaways: {
      title: "Key Takeaways",
      items: [
        "Speed of response is highly rated",
        "Conversational tone feels 'human-like'",
      ],
    },
  },
} as const;
