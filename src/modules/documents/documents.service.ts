import crypto from "crypto";

import { generateUploadUrl, uploadObject } from "@/services/storage/s3.service";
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
  deleteDocumentRepo,
  findDocumentByIdRepo,
  getDocumentsRepo,
  updateDocumentStatusRepo,
} from "./documents.repository";

const log = createModuleLogger("documents");

const MAX_PDF_BYTES = 25 * 1024 * 1024;

const extractFileKey = (fileUrl: string) => {
  const marker = ".amazonaws.com/";
  const index = fileUrl.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(fileUrl.slice(index + marker.length).split("?")[0] ?? "");
};

const sanitizeFileName = (fileName: string) => {
  const base = fileName.replace(/\\/g, "/").split("/").pop()?.trim() || "document.pdf";
  return base.replace(/[^\w.\- ()[\]]+/g, "_").slice(0, 180) || "document.pdf";
};

export const uploadDocumentDirect = async (
  organizationId: string,
  botId: string,
  fileName: string,
  fileBuffer: Buffer
) => {
  if (!fileBuffer.length) {
    throw new ValidationError("The uploaded PDF is empty.");
  }

  if (fileBuffer.length > MAX_PDF_BYTES) {
    throw new ValidationError("PDFs must be 25 MB or smaller.");
  }

  await assertCanUploadDocument(organizationId, fileBuffer.length);

  const safeName = sanitizeFileName(fileName);
  const fileId = crypto.randomUUID();
  const fileKey = buildDocumentS3Key(organizationId, safeName, fileId);
  const bucket = process.env.AWS_BUCKET_NAME!;
  const region = process.env.AWS_REGION!;
  const fileUrl = buildPublicS3Url(bucket, region, fileKey);

  await uploadObject(fileKey, fileBuffer, "application/pdf");

  const document = await createDocumentRepo({
    organizationId,
    botId,
    fileName: safeName,
    fileUrl,
    fileSizeBytes: fileBuffer.length,
    status: "PENDING",
  });

  await recordStorageUsage({
    organizationId,
    botId,
    bytes: fileBuffer.length,
  });

  const job = await documentQueue.add("process-document", {
    documentId: document.id,
    fileKey,
  });

  log.info(
    {
      organizationId,
      botId,
      documentId: document.id,
      fileName: safeName,
      fileSizeBytes: fileBuffer.length,
      jobId: job.id,
    },
    "Document uploaded and queued for processing"
  );

  return {
    document,
    jobId: job.id,
    message:
      "Document queued for processing. Poll GET /documents/bots/:botId for final status.",
  };
};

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

  const fileKey = extractFileKey(document.fileUrl);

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

export const getDocumentById = async (
  organizationId: string,
  documentId: string
) => {
  const document = await findDocumentByIdRepo(organizationId, documentId);
  if (!document) {
    throw new NotFoundError("document");
  }
  return document;
};

export const deleteDocument = async (
  organizationId: string,
  documentId: string
) => {
  const document = await findDocumentByIdRepo(organizationId, documentId);
  if (!document) {
    throw new NotFoundError("document");
  }

  await deleteDocumentRepo(organizationId, documentId);

  log.info({ organizationId, documentId }, "Document deleted");

  return { id: documentId };
};
