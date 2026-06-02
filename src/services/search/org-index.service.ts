import { meilisearch } from "@/config/meilisearch";

export type DocumentChunkRecord = {
  id: string;
  documentId: string;
  organizationId: string;
  botId: string;
  fileName: string;
  content: string;
  chunkIndex: number;
};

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

  const index = meilisearch.index(indexName);
  await index.updateFilterableAttributes([
    "botId",
    "organizationId",
    "documentId",
  ]);

  return index;
};

const waitForTask = async (taskUid: number) => {
  const result = await meilisearch.tasks.waitForTask(taskUid);

  if (result.status === "failed") {
    throw new Error(
      result.error?.message ?? "Meilisearch indexing failed"
    );
  }

  return result;
};

export const deleteDocumentChunks = async (
  organizationId: string,
  documentId: string
) => {
  const index = await ensureOrgIndex(organizationId);

  const filterTask = await index.deleteDocuments({
    filter: `documentId = "${documentId}"`,
  });
  await waitForTask(filterTask.taskUid);

  // Remove pre-chunk records that used document id as the Meilisearch primary key
  try {
    const legacyTask = await index.deleteDocument(documentId);
    await waitForTask(legacyTask.taskUid);
  } catch {
    // Document may not exist in the index
  }
};

export const indexDocumentChunks = async (
  organizationId: string,
  document: {
    id: string;
    organizationId: string;
    botId: string;
    fileName: string;
  },
  chunks: string[]
) => {
  const index = await ensureOrgIndex(organizationId);

  await deleteDocumentChunks(organizationId, document.id);

  const records: DocumentChunkRecord[] = chunks.map((content, chunkIndex) => ({
    id: `${document.id}_chunk_${chunkIndex}`,
    documentId: document.id,
    organizationId: document.organizationId,
    botId: document.botId,
    fileName: document.fileName,
    content,
    chunkIndex,
  }));

  const task = await index.addDocuments(records);
  return waitForTask(task.taskUid);
};
