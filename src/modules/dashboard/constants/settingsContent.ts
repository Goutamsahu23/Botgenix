export const settingsContent = {
  header: {
    title: "Workspace Settings",
    tabs: [
      { id: "general", label: "General", href: "/dashboard/settings" },
      { id: "billing", label: "Billing", href: "/dashboard/settings/billing" },
      { id: "team", label: "Team", href: "/dashboard/settings/team" },
    ],
    activeTab: "general",
  },
  intro: {
    title: "Configure your environment",
    subtitle:
      "Manage your personal profile, organization details, and global preferences.",
  },
  personalProfile: {
    label: "Personal Profile",
    fullName: {
      label: "Full Name",
      value: "Alexander Sterling",
    },
    email: {
      label: "Email Address",
      value: "alex@botgenix.ai",
    },
    avatarInitials: "AS",
  },
  proPlan: {
    title: "Pro Plan",
    description:
      "Your subscription renews in 12 days. Manage payment methods in billing.",
    price: "$49",
    period: "/mo",
    cta: { label: "View Billing", href: "/dashboard/settings/billing" },
  },
  organization: {
    label: "Organization",
    companyName: {
      label: "Company Name",
      value: "Botgenix AI Solutions",
    },
    workspaceDomain: {
      label: "Workspace Domain",
      value: "botgenix-internal",
      suffix: ".botgenix.ai",
    },
  },
  preferences: {
    label: "Preferences",
    items: [
      {
        id: "language",
        title: "Language",
        subtitle: "Default app language",
        icon: "globe" as const,
        iconClassName: "bg-tertiary-50 text-tertiary-500",
        type: "select" as const,
        value: "English (US)",
        options: ["English (US)", "English (UK)", "Spanish", "French"],
      },
      {
        id: "timezone",
        title: "Timezone",
        subtitle: "Local system time",
        icon: "clock" as const,
        iconClassName: "bg-secondary-50 text-secondary-500",
        type: "select" as const,
        value: "PST (UTC-8)",
        options: ["PST (UTC-8)", "EST (UTC-5)", "UTC", "CET (UTC+1)"],
      },
      {
        id: "dark-mode",
        title: "Dark Mode",
        subtitle: "Switch to dark theme",
        icon: "moon" as const,
        iconClassName: "bg-neutral-900 text-white",
        type: "toggle" as const,
        enabled: false,
      },
    ],
  },
  saveBar: {
    lastSaved: "Last saved: 2 minutes ago",
    discard: "Discard",
    save: "Save Changes",
  },
  footer: {
    copyright: "© 2024 Botgenix AI. All rights reserved.",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Status", href: "/status" },
    ],
  },
} as const;
