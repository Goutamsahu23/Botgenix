import { meilisearch } from "@/config/meilisearch";

export const getOrgIndexName = (organizationId: string) =>
  `org_${organizationId}`;

export const ensureOrgIndex = async (organizationId: string) => {
  const indexName = getOrgIndexName(organizationId);

  try {
    await meilisearch.createIndex(indexName, {
      primaryKey: "id",
    });
  } catch (error: any) {
    const indexAlreadyExists =
      error?.cause?.code === "index_already_exists" ||
      error?.code === "index_already_exists";

    if (!indexAlreadyExists) {
      throw error;
    }

    const index = meilisearch.index(indexName);
    const info = await index.getRawInfo();

    if (!info.primaryKey) {
      await index.update({ primaryKey: "id" });
    }
  }

  return meilisearch.index(indexName);
};

export const indexDocument = async (
  organizationId: string,
  document: {
    id: string;
    organizationId: string;
    botId: string;
    content: string;
    fileName: string;
  }
) => {
  const index = await ensureOrgIndex(organizationId);

  const task = await index.addDocuments([document]);
  const result = await meilisearch.tasks.waitForTask(task.taskUid);

  if (result.status === "failed") {
    throw new Error(
      result.error?.message ?? "Meilisearch indexing failed"
    );
  }

  return result;
};
