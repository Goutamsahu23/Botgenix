import { Request, Response } from "express";

import {
  createApiKey,
  getBotApiKeys,
  deleteApiKey,
} from "./apiKeys.service";

export const createApiKeyController =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const result = await createApiKey(
        req.ctx!.org.id,
        req.params.botId as string,
        req.body.name
      );

      return res.status(201).json({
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

export const getApiKeysController =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const keys = await getBotApiKeys(
        req.ctx!.org.id,
        req.params.botId as string
      );

      return res.json({
        success: true,
        data: keys,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  };

export const deleteApiKeyController =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      await deleteApiKey(
        req.ctx!.org.id,
        req.params.id as string
      );

      return res.json({
        success: true,
        message: "API key deleted",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Something went wrong",
      });
    }
  };