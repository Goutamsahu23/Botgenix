import { MessageRole } from "@/generated/prisma/client";

import { MAX_HISTORY_MESSAGES } from "./ai.constants";
import type { HistoryMessage } from "./ai.types";
import { buildSystemPrompt, toGroqRole, trimHistory } from "./prompt.utils";

export const buildChatMessages = (
  context: string,
  history: HistoryMessage[],
  question: string
) => {
  const trimmedHistory = trimHistory(history, MAX_HISTORY_MESSAGES);

  return [
    {
      role: "system" as const,
      content: buildSystemPrompt(context),
    },
    ...trimmedHistory.map((message) => ({
      role: toGroqRole(message.role as MessageRole),
      content: message.content,
    })),
    {
      role: "user" as const,
      content: question,
    },
  ];
};
