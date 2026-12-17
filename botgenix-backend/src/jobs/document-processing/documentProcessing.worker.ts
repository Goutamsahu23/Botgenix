import "dotenv/config";

import { Worker } from "bullmq";

import { redisConnection } from "@/config/redis";
import { prisma } from "@/config/database";
import { downloadObject } from "@/services/storage/cloudinary.service";
import { indexDocumentChunks } from "@/services/search/org-index.service";
import { deleteVectorChunks, indexVectorChunks, vectorSearchEnabled } from "@/services/search/qdrant.service";
import { createModuleLogger } from "@/utils/logger";

import { extractPdfText } from "./parsers/pdf.parser";
import { chunkText } from "@/utils/chunkText";

const log = createModuleLogger("document-worker");

export const documentWorker = new Worker(
  "document-processing",
  async (job) => {
    const { documentId, fileKey } = job.data;

    log.info({ jobId: job.id, documentId, fileKey }, "Processing document");

    const started = await prisma.document.updateMany({
      where: { id: documentId, status: { not: "INDEXED" } },
      data: { status: "PROCESSING" },
    });
    if (!started.count) return;

    const buffer = await downloadObject(fileKey);
    const pdf = await extractPdfText(buffer);

    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return;
    }

    const trimmed = pdf.text.trim();

    if (!trimmed) {
      throw new Error("No text extracted from PDF");
    }

    const chunks = chunkText(trimmed);
    const indexName = `org_${document.organizationId}`;

    if (vectorSearchEnabled) {
      const passages = pdf.pages.flatMap(({ text, num }) =>
        chunkText(text.trim(), 750).map((content) => ({ content, page: num }))
      );
      if (!passages.length) {
        throw new Error("No searchable pages extracted from PDF");
      }
      if (pdf.total > 500 || passages.length > 5000) {
        throw new Error("PDF exceeds the indexing limit");
      }
      await indexVectorChunks(passages.map((passage, chunkIndex) => ({
        ...passage,
        id: `${document.id}_chunk_${chunkIndex}`,
        documentId: document.id,
        organizationId: document.organizationId,
        botId: document.botId,
        fileName: document.fileName,
        chunkIndex,
      })));
    }

    await indexDocumentChunks(
      document.organizationId,
      {
        id: document.id,
        organizationId: document.organizationId,
        botId: document.botId,
        fileName: document.fileName,
      },
      chunks
    );

    log.info(
      {
        jobId: job.id,
        documentId,
        organizationId: document.organizationId,
        botId: document.botId,
        chunkCount: chunks.length,
        indexName,
      },
      "Document indexed in search"
    );

    const published = await prisma.document.updateMany({
      where: { id: documentId },
      data: { status: "INDEXED" },
    });
    if (!published.count && vectorSearchEnabled) {
      await deleteVectorChunks(document.organizationId, document.botId, document.id);
    }

    log.info({ jobId: job.id, documentId }, "Document processing completed");
  },
  {
    connection: redisConnection,
  }
);

documentWorker.on("error", (error) => {
  log.error({ err: error }, "Document worker error");
});

documentWorker.on("active", (job) => {
  log.debug({ jobId: job.id, jobName: job.name }, "Job started");
});

documentWorker.on("completed", (job) => {
  log.info({ jobId: job.id, jobName: job.name }, "Job completed");
});

documentWorker.on("failed", async (job, error) => {
  log.error(
    {
      err: error,
      jobId: job?.id,
      documentId: job?.data?.documentId,
    },
    "Document job failed"
  );

  const documentId = job?.data?.documentId as string | undefined;

  if (!job || !documentId || job.attemptsMade < (job.opts.attempts ?? 1)) {
    return;
  }

  try {
    await prisma.document.updateMany({
      where: { id: documentId, status: "PROCESSING" },
      data: { status: "FAILED" },
    });

    log.warn({ documentId, jobId: job?.id }, "Document marked as FAILED");
  } catch (updateError) {
    log.error(
      { err: updateError, documentId, jobId: job?.id },
      "Failed to mark document as FAILED"
    );
  }
});

export default documentWorker;
