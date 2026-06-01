import crypto from "crypto";

import { generateUploadUrl } from "@/services/storage/s3.service";
import { documentQueue } from "@/jobs/document-processing/documentProcessing.queue";

import {
  createDocumentRepo,
  findDocumentByIdRepo,
  getDocumentsRepo,
  updateDocumentStatusRepo,
} from "./documents.repository";

export const generateDocumentUpload = async (
  organizationId: string,
  botId: string,
  fileName: string,
  contentType: string
) => {
  const fileKey = `orgs/${organizationId}/documents/${crypto.randomUUID()}-${fileName}`;

  const uploadUrl = await generateUploadUrl(fileKey, contentType);

  const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileKey}`;

  const document = await createDocumentRepo({
    organizationId,
    botId,
    fileName,
    fileUrl,
    status: "PENDING",
  });

  return {
    uploadUrl,
    document,
    fileKey,
  };
};

export const confirmDocumentUpload = async (
  organizationId: string,
  documentId: string
) => {
  const document = await findDocumentByIdRepo(
    organizationId,
    documentId
  );

  if (!document) {
    throw new Error("Document not found");
  }

  if (document.status !== "PENDING" && document.status !== "FAILED") {
    throw new Error("Document is already being processed");
  }

  const fileKey = document.fileUrl.split(".amazonaws.com/")[1];

  if (!fileKey) {
    throw new Error("Invalid document file URL");
  }

  const job = await documentQueue.add("process-document", {
    documentId: document.id,
    fileKey,
  });

  const queuedDocument = await updateDocumentStatusRepo(
    document.id,
    "PENDING"
  );

  return {
    document: queuedDocument,
    jobId: job.id,
    message:
      "Document queued for processing. Poll GET /documents/bots/:botId for final status.",
  };
};

export const getDocuments = async (
  organizationId: string,
  botId: string
) => {
  return getDocumentsRepo(organizationId, botId);
};
