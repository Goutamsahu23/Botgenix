import { ensureOrgIndex } from "@/services/search/org-index.service";

import { SEARCH_RESULT_LIMIT } from "./search.constants";
import type { KnowledgeHit } from "./search.types";

export type { KnowledgeHit } from "./search.types";

export const searchKnowledge = async (
  organizationId: string,
  botId: string,
  query: string
): Promise<KnowledgeHit[]> => {
  const index = await ensureOrgIndex(organizationId);

  const result = await index.search<KnowledgeHit>(query, {
    limit: SEARCH_RESULT_LIMIT,
    filter: `botId = "${botId}"`,
  });

  return result.hits;
};
