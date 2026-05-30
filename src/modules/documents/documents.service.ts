import crypto from "crypto";

import { generateUploadUrl } from "@/services/storage/s3.service";

import {
  createDocumentRepo,
  getDocumentsRepo,
} from "./documents.repository";

export const generateDocumentUpload =
  async (
    organizationId: string,
    botId: string,
    fileName: string,
    contentType: string
  ) => {
    const fileKey = `orgs/${organizationId}/documents/${crypto.randomUUID()}-${fileName}`;

    const uploadUrl =
      await generateUploadUrl(
        fileKey,
        contentType
      );

    const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${fileKey}`;

    const document =
      await createDocumentRepo({
        organizationId,
        botId,

        fileName,

        fileUrl,

        status: "PENDING",
      });

    return {
      uploadUrl,
      document,
    };
  };

export const getDocuments =
  async (
    organizationId: string,
    botId: string
  ) => {
    return getDocumentsRepo(
      organizationId,
      botId
    );
  };