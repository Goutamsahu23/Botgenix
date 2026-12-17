export type KnowledgeHit = {
  id: string;
  documentId: string;
  botId: string;
  content: string;
  fileName?: string;
  chunkIndex?: number;
  page?: number;
};

export type DocumentChunkRecord = {
  id: string;
  documentId: string;
  organizationId: string;
  botId: string;
  fileName: string;
  content: string;
  chunkIndex: number;
  page?: number;
};
