import { Request, Response, NextFunction } from "express";

import { hashKey } from "@/utils/hashKey";
import { findApiKeyByHashRepo } from "@/modules/api-keys/apiKeys.repository";
import { AuthError } from "@/errors";

export const authenticateApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const apiKey = req.headers["x-api-key"] as string;

    if (!apiKey) {
      throw new AuthError("API_KEY_MISSING");
    }

    const key = await findApiKeyByHashRepo(hashKey(apiKey));

    if (!key) {
      throw new AuthError("API_KEY_INVALID");
    }

    req.bot = key.bot;
    req.organization = key.organization;

    next();
  } catch (error) {
    next(error);
  }
};
