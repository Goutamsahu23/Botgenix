import "dotenv/config";

import { Worker } from "bullmq";

import { redisConnection } from "@/config/redis";
import { prisma } from "@/config/database";
import { downloadObject } from "@/services/storage/s3.service";
import { indexDocumentChunks } from "@/services/search/org-index.service";

import { extractPdfText } from "./parsers/pdf.parser";

import { chunkText }
  from "@/utils/chunkText";

export const documentWorker = new Worker(
  "document-processing",
  async (job) => {
    const { documentId, fileKey } = job.data;

    console.log(`Processing document ${documentId}...`);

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

    console.log(
      `Indexed ${chunks.length} chunk(s) for document ${documentId} in ${indexName}`
    );

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "INDEXED" },
    });

    console.log(`Processed document ${documentId}`);
  },
  {
    connection: redisConnection,
  }
);

documentWorker.on("error", (error) => {
  console.error("Worker error:", error);
});

documentWorker.on("active", (job) => {
  console.log(`Job ${job.id} started (${job.name})`);
});

documentWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

documentWorker.on("failed", async (job, error) => {
  console.error(`Job ${job?.id} failed:`, error);

  const documentId = job?.data?.documentId as string | undefined;

  if (!documentId) {
    return;
  }

  try {
    await prisma.document.update({
      where: { id: documentId },
      data: { status: "FAILED" },
    });
  } catch (updateError) {
    console.error("Failed to mark document as FAILED:", updateError);
  }
});

export default documentWorker;
