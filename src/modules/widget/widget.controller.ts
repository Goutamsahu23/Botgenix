import { Request, Response } from "express";

import { sendErrorResponse } from "@/errors";

import {
  getPublicWidgetConfig,
  mintPublicWidgetToken,
  mintWidgetToken,
} from "./widget.service";

export const getWidgetConfigController = async (
  req: Request,
  res: Response
) => {
  try {
    const config = await getPublicWidgetConfig(req.params.botId as string);

    return res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const mintWidgetTokenController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await mintWidgetToken(
      req.ctx!.org.id,
      req.params.botId as string
    );

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const mintPublicWidgetTokenController = async (
  req: Request,
  res: Response
) => {
  try {
    const origin =
      typeof req.body?.origin === "string"
        ? req.body.origin
        : (req.headers.origin as string | undefined) ||
          (req.headers.referer as string | undefined);

    const data = await mintPublicWidgetToken(
      req.params.botId as string,
      origin
    );

    return res.json({
      success: true,
      data: {
        token: data.token,
        expiresIn: data.expiresIn,
        botId: data.botId,
      },
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};
