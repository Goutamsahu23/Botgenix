import { MessageRole } from "@/generated/prisma/client";

type HistoryMessage = {
  role: MessageRole;
  content: string;
};

type GroqRole = "system" | "user" | "assistant";

const MAX_HISTORY_MESSAGES = 10;

export const buildSystemPrompt = (context: string) => {
  return `You are a helpful AI assistant for a customer support bot.

Use the knowledge base context below and the conversation history to answer the user's latest question.
Answer ONLY using facts from the knowledge base context or information already stated in this conversation.
If the answer is not available, say you do not have enough information.

Knowledge base context:
${context || "No relevant documents found."}`;
};

const toGroqRole = (role: MessageRole): GroqRole => {
  if (role === "ASSISTANT") {
    return "assistant";
  }

  if (role === "SYSTEM") {
    return "system";
  }

  return "user";
};

export const buildChatMessages = (
  context: string,
  history: HistoryMessage[],
  question: string
) => {
  const trimmedHistory = history.slice(-MAX_HISTORY_MESSAGES);

  return [
    {
      role: "system" as const,
      content: buildSystemPrompt(context),
    },
    ...trimmedHistory.map((message) => ({
      role: toGroqRole(message.role),
      content: message.content,
    })),
    {
      role: "user" as const,
      content: question,
    },
  ];
};
