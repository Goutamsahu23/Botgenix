import crypto from "crypto";

import { generateUploadUrl } from "@/services/storage/s3.service";
import { documentQueue } from "@/jobs/document-processing/documentProcessing.queue";
import { recordStorageUsage } from "@/services/usage/usage.service";
import { assertCanUploadDocument } from "@/services/limits/limit.service";
import { ConflictError, NotFoundError, ValidationError } from "@/errors";
import { createModuleLogger } from "@/utils/logger";

import {
  buildDocumentS3Key,
  buildPublicS3Url,
} from "./documents.constants";
import {
  createDocumentRepo,
  findDocumentByIdRepo,
  getDocumentsRepo,
  updateDocumentStatusRepo,
} from "./documents.repository";

const log = createModuleLogger("documents");

export const generateDocumentUpload = async (
  organizationId: string,
  botId: string,
  fileName: string,
  contentType: string,
  fileSizeBytes?: number
) => {
  await assertCanUploadDocument(organizationId, fileSizeBytes ?? 0);

  const fileId = crypto.randomUUID();
  const fileKey = buildDocumentS3Key(organizationId, fileName, fileId);
  const uploadUrl = await generateUploadUrl(fileKey, contentType);

  const bucket = process.env.AWS_BUCKET_NAME!;
  const region = process.env.AWS_REGION!;
  const fileUrl = buildPublicS3Url(bucket, region, fileKey);

  const document = await createDocumentRepo({
    organizationId,
    botId,
    fileName,
    fileUrl,
    fileSizeBytes,
    status: "PENDING",
  });

  if (fileSizeBytes && fileSizeBytes > 0) {
    await recordStorageUsage({
      organizationId,
      botId,
      bytes: fileSizeBytes,
    });
  }

  log.info(
    {
      organizationId,
      botId,
      documentId: document.id,
      fileName,
      fileSizeBytes,
    },
    "Document upload URL generated"
  );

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
    throw new NotFoundError("document");
  }

  if (document.status !== "PENDING" && document.status !== "FAILED") {
    throw new ConflictError(
      "This document is already being processed or has been indexed."
    );
  }

  const fileKey = document.fileUrl.split(".amazonaws.com/")[1];

  if (!fileKey) {
    throw new ValidationError("The document file URL is invalid.");
  }

  const job = await documentQueue.add("process-document", {
    documentId: document.id,
    fileKey,
  });

  const queuedDocument = await updateDocumentStatusRepo(
    document.id,
    "PENDING"
  );

  log.info(
    {
      organizationId,
      documentId: document.id,
      botId: document.botId,
      jobId: job.id,
    },
    "Document queued for processing"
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
