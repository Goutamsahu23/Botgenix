export type SidebarIconKey =
  | "layoutDashboard"
  | "bookOpen"
  | "messageSquare"
  | "sliders"
  | "barChart"
  | "settings"
  | "helpCircle"
  | "key";

export const sidebarContent = {
  workspace: {
    name: "Workspace",
    tagline: "AI Digital Curator",
  },
  nav: [
    {
      id: "dashboard",
      label: "Dashboard",
      href: "/dashboard",
      icon: "layoutDashboard" satisfies SidebarIconKey,
    },
    {
      id: "knowledge-base",
      label: "Knowledge Base",
      href: "/dashboard/knowledge-base",
      icon: "bookOpen" satisfies SidebarIconKey,
    },
    {
      id: "customization",
      label: "Customization",
      href: "/dashboard/customization",
      icon: "sliders" satisfies SidebarIconKey,
    },
    {
      id: "analytics",
      label: "Analytics",
      href: "/dashboard/analytics",
      icon: "barChart" satisfies SidebarIconKey,
    },
    {
      id: "deploy",
      label: "Deploy",
      href: "/dashboard/deploy",
      icon: "key" satisfies SidebarIconKey,
    },
    {
      id: "callbacks",
      label: "Callbacks",
      href: "/dashboard/callbacks",
      icon: "messageSquare" satisfies SidebarIconKey,
    },
    {
      id: "settings",
      label: "Settings",
      href: "/dashboard/settings",
      icon: "settings" satisfies SidebarIconKey,
    },
  ],
  footerNav: [
    {
      label: "Support",
      href: "/support",
      icon: "helpCircle" satisfies SidebarIconKey,
    },
  ],
  newChatbot: {
    label: "New Chatbot",
    href: "/dashboard?create=1",
  },
} as const;
