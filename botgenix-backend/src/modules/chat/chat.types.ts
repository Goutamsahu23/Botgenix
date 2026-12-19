import { Message } from "@/generated/prisma/client";

import { KnowledgeHit } from "@/services/search/search.types";

export type RetrievedChunk = {
  id: string;
  documentId: string;
  fileName?: string;
  chunkIndex?: number;
  page?: number;
  content: string;
};

export type AIUsage = {
  inputTokens: number | null;
  outputTokens: number | null;
};

export type HistoryMessage = {
  role: string;
  content: string;
};

export type PreparedTurn = {
  history: Message[];
  hits: KnowledgeHit[];
  retrievedChunks: RetrievedChunk[];
  context: string;
  shouldCallGroq: boolean;
};

export type StreamChatEvent =
  | { type: "start"; conversationId: string }
  | { type: "token"; content: string }
  | {
      type: "done";
      answer: string;
      conversationId: string;
      messageId: string;
      inputTokens: number | null;
      outputTokens: number | null;
      retrievedChunks: RetrievedChunk[];
      callbackOffered: boolean;
    }
  | { type: "error"; message: string };

export type AskQuestionInput = {
  question: string;
  conversationId: string;
  visitorId?: string;
};
