import { Request, Response } from "express";

import {
  generateDocumentUpload,
  getDocuments,
} from "./documents.service";

export const generateUploadController =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const result =
        await generateDocumentUpload(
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

export const getDocumentsController =
  async (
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