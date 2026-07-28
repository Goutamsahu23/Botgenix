import { MAX_USER_MESSAGES_FOR_SEARCH } from "@/modules/chat/chat.constants";
import type { HistoryMessage } from "@/modules/chat/chat.types";

export const buildSearchQuery = (
  question: string,
  history: HistoryMessage[]
) => {
  const recentUserMessages = history
    .filter((message) => message.role === "USER")
    .slice(-MAX_USER_MESSAGES_FOR_SEARCH)
    .map((message) => message.content);

  return [...recentUserMessages, question].join(" ").trim();
};
