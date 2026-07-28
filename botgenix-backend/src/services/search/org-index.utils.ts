import { meilisearch } from "@/config/meilisearch";

export const waitForTask = async (taskUid: number) => {
  const result = await meilisearch.tasks.waitForTask(taskUid);

  if (result.status === "failed") {
    throw new Error(
      result.error?.message ?? "Meilisearch indexing failed"
    );
  }

  return result;
};
