import { Request, Response, NextFunction } from "express";

import { hashKey } from "@/utils/hashKey";
import { findApiKeyByHashRepo } from "@/modules/api-keys/apiKeys.repository";
import { AuthError } from "@/errors";
import {
  assertDomainAllowed,
  verifyWidgetToken,
} from "@/modules/widget/widget.service";
import { prisma } from "@/config/database";

/**
 * Accept either a durable API key (`x-api-key`) or a short-lived widget token
 * (`x-widget-token` / Authorization: Bearer).
 */
export const authenticateChatAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const apiKey = req.headers["x-api-key"] as string | undefined;
    const widgetHeader = req.headers["x-widget-token"] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearer =
      typeof authHeader === "string" && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : undefined;
    const widgetToken = widgetHeader || bearer;

    if (widgetToken && !apiKey) {
      const payload = verifyWidgetToken(widgetToken);
      const bot = await prisma.bot.findFirst({
        where: {
          id: payload.botId,
          organizationId: payload.organizationId,
        },
        include: { organization: true },
      });

      if (!bot) {
        throw new AuthError("INVALID_TOKEN", "Widget bot was not found.");
      }

      // Domain allowlist is enforced when minting the public widget token.
      req.bot = bot;
      req.organization = bot.organization;
      req.widgetAuth = {
        botId: bot.id,
        organizationId: bot.organizationId,
        source: "widget-token",
      };

      return next();
    }

    if (!apiKey) {
      throw new AuthError("API_KEY_MISSING");
    }

    const key = await findApiKeyByHashRepo(hashKey(apiKey));

    if (!key) {
      throw new AuthError("API_KEY_INVALID");
    }

    assertDomainAllowed(
      key.bot.allowedDomains,
      req.headers.origin || req.headers.referer
    );

    req.bot = key.bot;
    req.organization = key.organization;
    req.widgetAuth = {
      botId: key.bot.id,
      organizationId: key.organization.id,
      source: "api-key",
    };

    next();
  } catch (error) {
    next(error);
  }
};
