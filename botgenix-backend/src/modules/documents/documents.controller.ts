import { Request, Response } from "express";

import { sendErrorResponse, ValidationError } from "@/errors";

import {
  generateDocumentUpload,
  confirmDocumentUpload,
  uploadDocumentDirect,
  getDocuments,
  getDocumentById,
  deleteDocument,
} from "./documents.service";
import { generateUploadSchema } from "./documents.schema";

export const generateUploadController = async (
  req: Request,
  res: Response
) => {
  try {
    const body = generateUploadSchema.parse(req.body);

    const result = await generateDocumentUpload(
      req.ctx!.org.id,
      body.botId,
      body.fileName,
      body.contentType,
      body.fileSizeBytes
    );

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const uploadDocumentController = async (
  req: Request,
  res: Response
) => {
  try {
    const botId =
      (typeof req.headers["x-bot-id"] === "string"
        ? req.headers["x-bot-id"]
        : null) ||
      (typeof req.query.botId === "string" ? req.query.botId : null);

    const rawName =
      (typeof req.headers["x-file-name"] === "string"
        ? req.headers["x-file-name"]
        : null) ||
      (typeof req.query.fileName === "string" ? req.query.fileName : null);

    if (!botId) {
      throw new ValidationError("botId is required.", { field: "x-bot-id" });
    }

    if (!rawName) {
      throw new ValidationError("fileName is required.", {
        field: "x-file-name",
      });
    }

    const fileName = decodeURIComponent(rawName);
    const fileBuffer = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(req.body ?? []);

    const result = await uploadDocumentDirect(
      req.ctx!.org.id,
      botId,
      fileName,
      fileBuffer
    );

    return res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const confirmUploadController = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await confirmDocumentUpload(
      req.ctx!.org.id,
      req.params.id as string
    );

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const getDocumentsController = async (req: Request, res: Response) => {
  try {
    const docs = await getDocuments(
      req.ctx!.org.id,
      req.params.botId as string
    );

    res.setHeader("Cache-Control", "no-store");
    return res.json({
      success: true,
      data: docs,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const getDocumentController = async (req: Request, res: Response) => {
  try {
    const document = await getDocumentById(
      req.ctx!.org.id,
      req.params.id as string
    );

    return res.json({
      success: true,
      data: document,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const deleteDocumentController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await deleteDocument(
      req.ctx!.org.id,
      req.params.id as string
    );

    return res.json({
      success: true,
      data,
      message: "Document deleted",
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};
