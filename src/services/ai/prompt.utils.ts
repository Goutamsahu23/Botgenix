import { MessageRole } from "@/generated/prisma/client";

import { buildSystemPromptTemplate } from "./ai.constants";
import type { GroqRole, HistoryMessage } from "./ai.types";

export const buildSystemPrompt = (context: string) =>
  buildSystemPromptTemplate(context);

export const toGroqRole = (role: MessageRole): GroqRole => {
  if (role === "ASSISTANT") {
    return "assistant";
  }

  if (role === "SYSTEM") {
    return "system";
  }

  return "user";
};

export const trimHistory = <T>(history: T[], maxMessages: number) =>
  history.slice(-maxMessages);
