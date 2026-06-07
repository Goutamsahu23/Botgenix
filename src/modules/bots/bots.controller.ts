import { Request, Response } from "express";

import {
  createBot,
  getBots,
  getBotById,
  updateBot,
  deleteBot,
} from "./bots.service";
import { respondServiceError } from "@/utils/serviceError";

export const createBotController = async (
  req: Request,
  res: Response
) => {
  try {
    const bot = await createBot(
      req.ctx!.org.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      data: bot,
    });
  } catch (error) {
    return respondServiceError(res, error);
  }
};

export const getBotsController = async (
  req: Request,
  res: Response
) => {
  try {
    const bots = await getBots(
      req.ctx!.org.id
    );

    return res.json({
      success: true,
      data: bots,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getBotController = async (
  req: Request,
  res: Response
) => {
  try {
    const bot = await getBotById(
      req.ctx!.org.id,
      req.params.id as string
    );

    return res.json({
      success: true,
      data: bot,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const updateBotController = async (
  req: Request,
  res: Response
) => {
  try {
    const bot = await updateBot(
      req.ctx!.org.id,
      req.params.id as string,
      req.body
    );

    return res.json({
      success: true,
      data: bot,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const deleteBotController = async (
  req: Request,
  res: Response
) => {
  try {
    await deleteBot(
      req.ctx!.org.id,
      req.params.id as string
    );

    return res.json({
      success: true,
      message: "Bot deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};