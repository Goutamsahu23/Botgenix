export type StatIconKey = "messageSquare" | "link" | "timer";
export type BotIconKey = "bot" | "shoppingCart" | "calendar";
export type BotStatus = "online" | "training" | "live";
export type TrendDirection = "up" | "down";

export const dashboardContent = {
  greeting: {
    name: "Alex",
    message: "Your bots handled 1,420 conversations while you were away.",
  },
  actions: {
    filter: { label: "Filter" },
    newChatbot: { label: "New Chatbot", href: "/dashboard?create=1" },
  },
  stats: [
    {
      id: "total-chats",
      label: "Total Chats",
      value: "12,842",
      trend: { value: "+ 12.4%", direction: "up" satisfies TrendDirection },
      icon: "messageSquare" satisfies StatIconKey,
    },
    {
      id: "lead-rate",
      label: "Lead Rate",
      value: "8.4%",
      trend: { value: "+ 3.1%", direction: "up" satisfies TrendDirection },
      icon: "link" satisfies StatIconKey,
    },
    {
      id: "response-time",
      label: "Response Time",
      value: "1.2s",
      trend: { value: "- 0.4s", direction: "down" satisfies TrendDirection },
      icon: "timer" satisfies StatIconKey,
    },
  ],
  aiInsight: {
    label: "AI Insight",
    heading: "Boost sales by 15%",
    description: "Deploy 'Pricing Bot' to your Checkout page.",
    cta: { label: "Optimize Now", href: "/dashboard/analytics" },
  },
  bots: [
    {
      id: "support-bot",
      name: "Support Bot",
      status: "online" satisfies BotStatus,
      icon: "bot" satisfies BotIconKey,
      iconWrapperClassName: "bg-primary-500",
      iconClassName: "text-white",
      stats: [
        { label: "Total Chats", value: "1,240" },
        { label: "Conversion", value: "12%" },
      ],
      teamAvatars: 3,
      manageHref: "/bots/support",
      showProgress: false,
    },
    {
      id: "sales-assistant",
      name: "Sales Assistant",
      status: "training" satisfies BotStatus,
      icon: "shoppingCart" satisfies BotIconKey,
      iconWrapperClassName: "bg-secondary-50",
      iconClassName: "text-secondary-500",
      stats: [
        { label: "Total Chats", value: "482" },
        { label: "Conversion", value: "4.2%" },
      ],
      manageHref: "/bots/sales",
      showProgress: true,
      progress: 75,
      progressLabel: "75% Trained",
    },
  ],
  bookingBot: {
    id: "booking-concierge",
    name: "Booking Concierge",
    description:
      "Automated scheduling for your premium clients and VIP members.",
    status: "live" satisfies BotStatus,
    icon: "calendar" satisfies BotIconKey,
    iconWrapperClassName: "bg-tertiary-50",
    iconClassName: "text-tertiary-500",
    lastSync: "2 mins ago",
    settingsHref: "/bots/booking/settings",
  },
} as const;

export const botStatusLabels: Record<BotStatus, string> = {
  online: "Online",
  training: "Training",
  live: "Live",
};

export const botStatusStyles: Record<
  BotStatus,
  { dot: string; text: string }
> = {
  online: { dot: "bg-success", text: "text-success" },
  training: { dot: "bg-warning", text: "text-warning" },
  live: { dot: "bg-success", text: "text-success" },
};
