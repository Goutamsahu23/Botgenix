const topics = [
  [/price|pricing|\bplans?\b|subscriptions?|billing/i, ["What plans are available?", "What’s included in each plan?"]],
  [/shipping|deliver(?:y|ies)|\borders?\b/i, ["What delivery options are available?", "How can I check my order?"]],
  [/returns?|refund|exchanges?/i, ["What is your return policy?", "How do I request a refund?"]],
  [/warrant(?:y|ies)|repairs?/i, ["What does the warranty cover?", "How do I request a repair?"]],
  [/menu|restaurant|cafe|catering|bakery/i, ["What’s on the menu?", "Do you offer catering?"]],
  [/appointments?|bookings?|reservations?|clinic|salon/i, ["How do I book an appointment?", "What are your opening hours?"]],
  [/courses?|enrol[lm]?|tuition|admissions?/i, ["What courses are available?", "How do I enroll?"]],
  [/properties|\bproperty\b|real estate|rentals?/i, ["What properties are available?", "How do I arrange a viewing?"]],
  [/onboarding|installation|getting started|setup|product guide/i, ["How do I get started?", "What are the setup steps?"]],
  [/support|troubleshoot|contact/i, ["How can I contact support?", "Where can I find troubleshooting help?"]],
] as const;

const generalQuestions = [
  "What products or services do you offer?",
  "How do I get started?",
  "How can I contact your team?",
];

export function suggestBusinessQuestions(context: string) {
  const text = context.replace(/[_./-]+/g, " ");
  const matches = topics.filter(([pattern]) => pattern.test(text)).map(([, questions]) => questions);
  const questions = [...matches.map(([first]) => first), ...matches.map(([, second]) => second)];

  return [...new Set([...questions, ...generalQuestions])].slice(0, 5);
}
