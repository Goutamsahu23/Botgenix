type HistoryMessage = {
  role: string;
  content: string;
};

const MAX_USER_MESSAGES_FOR_SEARCH = 3;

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
