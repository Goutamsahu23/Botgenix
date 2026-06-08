import { MessageRole } from "@/generated/prisma/client";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type AICompletionResult = {
  content: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
};

export type HistoryMessage = {
  role: MessageRole | string;
  content: string;
};

export type GroqRole = "system" | "user" | "assistant";
