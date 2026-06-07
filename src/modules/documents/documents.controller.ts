import { Request, Response } from "express";

import { sendErrorResponse } from "@/errors";

import {
  generateDocumentUpload,
  confirmDocumentUpload,
  getDocuments,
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

export const getDocumentsController = async (
  req: Request,
  res: Response
) => {
  try {
    const docs = await getDocuments(
      req.ctx!.org.id,
      req.params.botId as string
    );

    return res.json({
      success: true,
      data: docs,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};
