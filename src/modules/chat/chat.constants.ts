export const NO_CONTEXT_ANSWER =
  "I don't have enough information in my knowledge base to answer that question.";

export const isFailedAnswer = (content: string, contextFound: boolean) =>
  !contextFound || content === NO_CONTEXT_ANSWER;
