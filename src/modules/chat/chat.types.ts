export type RetrievedChunk = {
  id: string;
  documentId: string;
  fileName?: string;
  chunkIndex?: number;
  content: string;
};

export type AIUsage = {
  inputTokens: number | null;
  outputTokens: number | null;
};
