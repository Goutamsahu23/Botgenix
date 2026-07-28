import { meilisearch } from "@/config/meilisearch";

import { ORG_INDEX_PREFIX } from "./search.constants";
import type { DocumentChunkRecord } from "./search.types";
import { waitForTask } from "./org-index.utils";

export type { DocumentChunkRecord } from "./search.types";

export const getOrgIndexName = (organizationId: string) =>
  `${ORG_INDEX_PREFIX}${organizationId}`;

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

  const filterable = (await index.getFilterableAttributes()) ?? [];
  const required = ["botId", "organizationId", "documentId"] as const;
  const missing = required.filter((attr) => !filterable.includes(attr));

  if (missing.length > 0) {
    const settingsTask = await index.updateFilterableAttributes([...required]);
    await waitForTask(settingsTask.taskUid);
  }

  return index;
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
