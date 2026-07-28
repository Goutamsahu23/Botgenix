export type ToneId = "professional" | "friendly" | "concise";
export type ThemeMode = "light" | "dark";
export type ToneIconKey = "star" | "smile" | "alignLeft";

export const customizationContent = {
  header: {
    title: "Bot Customization",
    subtitle: "Define personality and visual identity",
    actions: {
      discard: "Discard",
      save: "Save Changes",
    },
  },
  appearance: {
    title: "Appearance",
    brandColor: {
      label: "Brand Color",
      colors: [
        { id: "blue", value: "#4361EE" },
        { id: "purple", value: "#7209B7" },
        { id: "teal", value: "#4CC9F0" },
        { id: "red", value: "#EF4444" },
      ],
      selectedId: "blue",
    },
    botLogo: {
      label: "Bot Logo",
      changeLabel: "Change image",
      hint: "Recommended size 512×512px. PNG or SVG.",
    },
    themeMode: {
      label: "Theme Mode",
      selected: "light" satisfies ThemeMode,
      options: [
        { id: "light", label: "Light", icon: "sun" as const },
        { id: "dark", label: "Dark", icon: "moon" as const },
      ],
    },
  },
  personality: {
    title: "Personality",
    assistantTone: {
      label: "Assistant Tone",
      selected: "professional" satisfies ToneId,
      options: [
        {
          id: "professional",
          label: "Professional",
          icon: "star" satisfies ToneIconKey,
        },
        {
          id: "friendly",
          label: "Friendly",
          icon: "smile" satisfies ToneIconKey,
        },
        {
          id: "concise",
          label: "Concise",
          icon: "alignLeft" satisfies ToneIconKey,
        },
      ],
    },
    welcomeMessage: {
      label: "Welcome Message",
      value:
        "Hi there! I'm Botgenix. How can I assist you with your project today?",
    },
  },
  livePreview: {
    badge: "Live Preview",
    botName: "Botgenix AI",
    botTagline: "AI Digital Curator • Online",
    messages: [
      {
        id: "bot-1",
        role: "bot" as const,
        text: "Hi there! I'm Botgenix. How can I assist you with your project today?",
        time: "10:42 AM",
      },
      {
        id: "user-1",
        role: "user" as const,
        text: "Can you tell me about your pricing tiers?",
        time: "10:43 AM",
      },
    ],
    insight:
      "Botgenix is currently in 'Professional' mode. I am providing structured, clear, and formal responses based on your settings.",
    inputPlaceholder: "Test the chat...",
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
