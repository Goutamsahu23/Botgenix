import { meilisearch } from "@/config/meilisearch";

export const searchKnowledge =
  async (
    organizationId: string,
    botId: string,
    query: string
  ) => {
    const index =
      meilisearch.index(
        `org_${organizationId}`
      );

      const result =
      await index.search(query, {
        limit: 5,
    
        filter: [
          `botId = "${botId}"`,
        ],
      });

    return result.hits;
  };