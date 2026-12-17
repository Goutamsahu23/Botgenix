import crypto from "crypto";

import { documentQueue } from "@/jobs/document-processing/documentProcessing.queue";
import { recordStorageUsage } from "@/services/usage/usage.service";
import { assertCanUploadDocument } from "@/services/limits/limit.service";
import {
  deleteObject,
  uploadPdfObject,
} from "@/services/storage/cloudinary.service";
import { ConflictError, NotFoundError, ValidationError } from "@/errors";
import { createModuleLogger } from "@/utils/logger";
import { deleteVectorChunks, vectorSearchEnabled } from "@/services/search/qdrant.service";

import {
  buildDocumentPublicId,
  extractCloudinaryPublicId,
} from "./documents.constants";
import {
  createDocumentRepo,
  deleteDocumentRepo,
  findDocumentByIdRepo,
  getDocumentsRepo,
} from "./documents.repository";

const log = createModuleLogger("documents");

const MAX_PDF_BYTES = 25 * 1024 * 1024;

const sanitizeFileName = (fileName: string) => {
  const base =
    fileName.replace(/\\/g, "/").split("/").pop()?.trim() || "document.pdf";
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
  const publicId = buildDocumentPublicId(organizationId, safeName, fileId);

  const uploaded = await uploadPdfObject(publicId, fileBuffer);

  const document = await createDocumentRepo({
    organizationId,
    botId,
    fileName: safeName,
    fileUrl: uploaded.secureUrl,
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
    fileKey: uploaded.publicId,
  }, {
    deduplication: { id: document.id },
    attempts: 3,
    backoff: { type: "exponential", delay: 2_000 },
  });

  log.info(
    {
      organizationId,
      botId,
      documentId: document.id,
      fileName: safeName,
      fileSizeBytes: fileBuffer.length,
      publicId: uploaded.publicId,
      jobId: job.id,
    },
    "Document uploaded to Cloudinary and queued for processing"
  );

  return {
    document,
    jobId: job.id,
    message:
      "Document queued for processing. Poll GET /documents/bots/:botId for final status.",
  };
};

export const generateDocumentUpload = async (
  _organizationId?: string,
  _botId?: string,
  _fileName?: string,
  _contentType?: string,
  _fileSizeBytes?: number
) => {
  throw new ValidationError(
    "Presigned uploads are no longer supported. Use POST /api/v1/documents/upload."
  );
};

export const confirmDocumentUpload = async (
  organizationId: string,
  documentId: string
) => {
  const document = await findDocumentByIdRepo(organizationId, documentId);

  if (!document) {
    throw new NotFoundError("document");
  }

  if (document.status !== "PENDING" && document.status !== "FAILED") {
    throw new ConflictError(
      "This document is already being processed or has been indexed."
    );
  }

  const fileKey =
    extractCloudinaryPublicId(document.fileUrl) ??
    document.fileUrl;

  if (!fileKey) {
    throw new ValidationError("The document file URL is invalid.");
  }

  const job = await documentQueue.add("process-document", {
    documentId: document.id,
    fileKey,
  }, {
    deduplication: { id: document.id },
    attempts: 3,
    backoff: { type: "exponential", delay: 2_000 },
  });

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
    document,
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

  const publicId = extractCloudinaryPublicId(document.fileUrl);
  if (vectorSearchEnabled) {
    await deleteVectorChunks(organizationId, document.botId, document.id);
  }
  if (publicId) {
    await deleteObject(publicId);
  }

  await deleteDocumentRepo(organizationId, documentId);

  log.info({ organizationId, documentId }, "Document deleted");

  return { id: documentId };
};
