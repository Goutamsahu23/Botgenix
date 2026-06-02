import { meilisearch } from "@/config/meilisearch";
import { ensureOrgIndex } from "@/services/search/org-index.service";

export type KnowledgeHit = {
  id: string;
  documentId: string;
  botId: string;
  content: string;
  fileName?: string;
  chunkIndex?: number;
};

export const searchKnowledge = async (
  organizationId: string,
  botId: string,
  query: string
): Promise<KnowledgeHit[]> => {
  const index = await ensureOrgIndex(organizationId);

  const result = await index.search<KnowledgeHit>(query, {
    limit: 5,
    filter: `botId = "${botId}"`,
  });

  return result.hits;
};