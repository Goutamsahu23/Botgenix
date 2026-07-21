import { ApiError } from "./errors";
import {
  apiFetch,
  getApiBaseUrl,
  notifySessionExpired,
} from "./client";
import type { Document } from "./types";

export type GenerateUploadInput = {
  fileName: string;
  contentType: "application/pdf";
  botId: string;
  fileSizeBytes?: number;
};

export type GeneratedUpload = {
  uploadUrl: string;
  document: Document;
  fileKey: string;
};

export type ConfirmedUpload = {
  document: Document;
  jobId: string;
  message: string;
};

type UploadResponseBody = {
  message?: string;
  code?: string;
  data?: ConfirmedUpload;
  limitType?: string;
};

export const generateUploadUrl = (
  input: GenerateUploadInput,
  orgId: string,
) =>
  apiFetch<GeneratedUpload>("/api/v1/documents/generate-upload-url", {
    method: "POST",
    body: input,
    orgId,
  });

export const confirmUpload = (documentId: string, orgId: string) =>
  apiFetch<ConfirmedUpload>(
    `/api/v1/documents/${encodeURIComponent(documentId)}/confirm-upload`,
    { method: "POST", orgId },
  );

export const listByBot = (botId: string, orgId: string) =>
  apiFetch<Document[]>(
    `/api/v1/documents/bots/${encodeURIComponent(botId)}`,
    { orgId },
  );

export const getOne = (documentId: string, orgId: string) =>
  apiFetch<Document>(
    `/api/v1/documents/${encodeURIComponent(documentId)}`,
    { orgId },
  );

export const remove = (documentId: string, orgId: string) =>
  apiFetch<{ id: string }>(
    `/api/v1/documents/${encodeURIComponent(documentId)}`,
    { method: "DELETE", orgId },
  );

export async function uploadPdf(
  file: File,
  botId: string,
  orgId: string,
  onProgress?: (percent: number) => void,
): Promise<ConfirmedUpload> {
  if (file.type && file.type !== "application/pdf") {
    throw new ApiError({
      status: 400,
      code: "INVALID_FILE_TYPE",
      message: "Only PDF files can be uploaded.",
    });
  }

  return new Promise<ConfirmedUpload>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `${getApiBaseUrl()}/api/v1/documents/upload`);
    request.withCredentials = true;
    request.setRequestHeader("content-type", "application/pdf");
    request.setRequestHeader("x-org-id", orgId);
    request.setRequestHeader("x-bot-id", botId);
    request.setRequestHeader("x-file-name", encodeURIComponent(file.name));

    request.upload.addEventListener("progress", (event) => {
      if (!event.lengthComputable) return;
      onProgress?.(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    });

    request.addEventListener("load", () => {
      let body: UploadResponseBody | null = null;

      try {
        body = JSON.parse(request.responseText) as UploadResponseBody;
      } catch {
        // The error below provides a stable fallback for non-JSON responses.
      }

      if (request.status < 200 || request.status >= 300 || !body?.data) {
        if (request.status === 401) {
          notifySessionExpired();
        }

        reject(
          new ApiError({
            status: request.status,
            code: body?.code ?? "UPLOAD_FAILED",
            message: body?.message ?? "The PDF could not be uploaded.",
            limitType: body?.limitType,
          }),
        );
        return;
      }

      onProgress?.(100);
      resolve(body.data);
    });

    request.addEventListener("error", () => {
      reject(
        new ApiError({
          status: 0,
          code: "UPLOAD_FAILED",
          message: "The PDF upload was interrupted. Please try again.",
        }),
      );
    });

    request.send(file);
  });
}
