import { prisma } from "@/config/database";

import { searchKnowledge } from "./meilisearch.service";
import { searchVectorChunks, vectorSearchEnabled } from "./qdrant.service";
import { SEARCH_RESULT_LIMIT } from "./search.constants";
import type { KnowledgeHit } from "./search.types";

export async function searchPublishedKnowledge(
  organizationId: string,
  botId: string,
  query: string,
  semanticQuery?: string
): Promise<KnowledgeHit[]> {
  const published = async (hits: KnowledgeHit[]) => {
    if (!hits.length) return [];
    const documents = await prisma.document.findMany({
      where: {
        organizationId,
        botId,
        status: "INDEXED",
        id: { in: [...new Set(hits.map((hit) => hit.documentId))] },
      },
      select: { id: true },
    });
    const ids = new Set(documents.map(({ id }) => id));
    return hits.filter((hit) => ids.has(hit.documentId)).slice(0, SEARCH_RESULT_LIMIT);
  };

  if (vectorSearchEnabled && semanticQuery) {
    const hits = await published(await searchVectorChunks(organizationId, botId, semanticQuery));
    if (hits.length) return hits;
  }

  return published(await searchKnowledge(organizationId, botId, query));
}
