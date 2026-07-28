import "dotenv/config";

import { Worker } from "bullmq";

import { redisConnection } from "@/config/redis";
import { prisma } from "@/config/database";
import { downloadObject } from "@/services/storage/cloudinary.service";
import { indexDocumentChunks } from "@/services/search/org-index.service";
import { createModuleLogger } from "@/utils/logger";

import { extractPdfText } from "./parsers/pdf.parser";
import { chunkText } from "@/utils/chunkText";

const log = createModuleLogger("document-worker");

export const documentWorker = new Worker(
  "document-processing",
  async (job) => {
    const { documentId, fileKey } = job.data;

    log.info({ jobId: job.id, documentId, fileKey }, "Processing document");

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "PROCESSING" },
    });

    const buffer = await downloadObject(fileKey);
    const text = await extractPdfText(buffer);

    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error("Document not found");
    }

    const trimmed = text.trim();

    if (!trimmed) {
      throw new Error("No text extracted from PDF");
    }

    const chunks = chunkText(trimmed);
    const indexName = `org_${document.organizationId}`;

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

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "INDEXED" },
    });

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

  if (!documentId) {
    return;
  }

  try {
    await prisma.document.update({
      where: { id: documentId },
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
