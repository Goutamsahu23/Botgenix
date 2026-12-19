export const painPoints = [
  {
    number: "01",
    title: "The same questions, on repeat",
    description:
      "Your team keeps answering what is already explained in your PDFs.",
  },
  {
    number: "02",
    title: "Silence after business hours",
    description:
      "Customers need help when your team is offline—and often leave without it.",
  },
  {
    number: "03",
    title: "Different answers from everyone",
    description:
      "Scattered knowledge makes every response depend on who is available.",
  },
] as const;

export const magicSteps = [
  {
    number: "01",
    eyebrow: "Upload",
    title: "Bring your best answers",
    description:
      "Add product guides, policies, handbooks, and other PDFs your team already trusts.",
  },
  {
    number: "02",
    eyebrow: "Learn",
    title: "Botgenix organizes the knowledge",
    description:
      "Your documents are extracted, split into useful sections, and indexed for fast retrieval.",
  },
  {
    number: "03",
    eyebrow: "Deploy",
    title: "Meet customers where they are",
    description:
      "Copy one embed snippet and start answering questions. Pro and Business let you style the widget to match your brand.",
  },
] as const;

export const pipelineSteps = [
  { label: "Upload", detail: "Your PDFs" },
  { label: "Extract", detail: "Clean text" },
  { label: "Index", detail: "Useful chunks" },
  { label: "Retrieve", detail: "Best context" },
  { label: "Answer", detail: "Clear response" },
] as const;

export const outcomes = [
  {
    index: "01",
    title: "Instant answers, grounded in your docs",
    description:
      "Turn the information you already maintain into helpful, consistent conversations.",
    accent: "primary",
  },
  {
    index: "02",
    title: "A widget that feels like your brand",
    description:
      "Make the experience yours, then embed it into your product or marketing site.",
    accent: "secondary",
  },
  {
    index: "03",
    title: "Usage you can actually understand",
    description:
      "See message activity and understand how customers use your assistant.",
    accent: "tertiary",
  },
  {
    index: "04",
    title: "Room to grow, without guesswork",
    description:
      "Start free and move up when you need more bots, documents, and monthly messages.",
    accent: "dark",
  },
] as const;

export const industries = [
  ["SaaS", "Explain setup, features, and product documentation around the clock."],
  ["Ecommerce", "Answer product, shipping, and returns questions before checkout."],
  ["Healthcare", "Make approved patient and practice information easier to find."],
  ["Real estate", "Turn property guides and buyer information into quick answers."],
  ["Education", "Help learners navigate course materials, policies, and handbooks."],
  ["Agencies", "Give every client a polished knowledge assistant without custom builds."],
] as const;

export const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Build and test your first assistant.",
    limits: ["1 bot", "5 documents", "100 messages / month"],
    featured: false,
  },
  {
    name: "Pro",
    price: "$29",
    description: "For teams ready to put knowledge to work.",
    limits: ["5 bots", "50 documents", "5,000 messages / month"],
    featured: true,
  },
  {
    name: "Business",
    price: "$99",
    description: "For growing businesses with more demand.",
    limits: ["20 bots", "200 documents", "50,000 messages / month"],
    featured: false,
  },
] as const;
