import { Request, Response } from "express";

import {
  generateDocumentUpload,
  confirmDocumentUpload,
  getDocuments,
} from "./documents.service";

export const generateUploadController = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await generateDocumentUpload(
      req.ctx!.org.id,
      req.body.botId,
      req.body.fileName,
      req.body.contentType
    );

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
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
  } catch (error: any) {
    if (error.message === "Document not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "Document is already being processed") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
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
      return res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  };