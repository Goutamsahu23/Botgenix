export const NO_CONTEXT_ANSWER =
  "I don't have enough information in my knowledge base to answer that question.";

export const offersCallback = (answer: string) =>
  answer.trim().replace(/’/g, "'").toLowerCase().startsWith(NO_CONTEXT_ANSWER.toLowerCase());

export const MAX_USER_MESSAGES_FOR_SEARCH = 3;

export const STREAM_ERROR_MESSAGE =
  "Something went wrong while streaming the response.";
