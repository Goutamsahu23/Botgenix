import "dotenv/config";

import { Worker } from "bullmq";

import { redisConnection } from "@/config/redis";
import { prisma } from "@/config/database";
import { downloadObject } from "@/services/storage/s3.service";
import { indexDocument } from "@/services/search/org-index.service";

import { extractPdfText } from "./parsers/pdf.parser";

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

    const indexName = `org_${document.organizationId}`;

    await indexDocument(document.organizationId, {
      id: document.id,
      organizationId: document.organizationId,
      botId: document.botId,
      content: text,
      fileName: document.fileName,
    });

    console.log(`Indexed document ${documentId} in ${indexName}`);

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
