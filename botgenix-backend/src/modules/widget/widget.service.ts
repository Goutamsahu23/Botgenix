import jwt from "jsonwebtoken";

import { env } from "@/config";
import { prisma } from "@/config/database";
import { AuthError, NotFoundError, ValidationError } from "@/errors";
import { createModuleLogger } from "@/utils/logger";
import { getOrgSubscriptionWithPlan, hasBotCustomization } from "@/services/limits/limit.service";
import { suggestBusinessQuestions } from "./widget.suggestions";

const log = createModuleLogger("widget");

const getWidgetSecret = () => env.WIDGET_TOKEN_SECRET || env.JWT_SECRET;

export type WidgetTokenPayload = {
  botId: string;
  organizationId: string;
  typ: "widget";
};

export const getPublicWidgetConfig = async (botId: string) => {
  const bot = await prisma.bot.findUnique({
    where: { id: botId },
    select: {
      id: true,
      name: true,
      description: true,
      welcomeMessage: true,
      themeColor: true,
      logoUrl: true,
      allowedDomains: true,
      organizationId: true,
    },
  });

  if (!bot) {
    throw new NotFoundError("bot");
  }

  const customized = (bot.welcomeMessage !== null || bot.themeColor !== null || bot.logoUrl !== null)
    && hasBotCustomization(await getOrgSubscriptionWithPlan(bot.organizationId));
  const documents = await prisma.document.findMany({
    where: { botId: bot.id, organizationId: bot.organizationId, status: "INDEXED" },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { fileName: true },
  });
  const topicContext = [bot.name, bot.description, ...documents.map(({ fileName }) => fileName)].join(" ");

  return {
    botId: bot.id,
    name: bot.name,
    description: bot.description,
    welcomeMessage:
      (customized ? bot.welcomeMessage : null) ??
      `Hi! I'm ${bot.name}. Ask me anything about our business.`,
    themeColor: (customized ? bot.themeColor : null) ?? "#4361EE",
    logoUrl: customized ? bot.logoUrl : null,
    suggestedQuestions: suggestBusinessQuestions(topicContext),
    organizationId: bot.organizationId,
  };
};

export const mintWidgetToken = async (
  organizationId: string,
  botId: string
) => {
  const bot = await prisma.bot.findFirst({
    where: { id: botId, organizationId },
  });

  if (!bot) {
    throw new NotFoundError("bot");
  }

  const token = jwt.sign(
    {
      botId: bot.id,
      organizationId: bot.organizationId,
      typ: "widget",
    } satisfies WidgetTokenPayload,
    getWidgetSecret(),
    { expiresIn: "12h" }
  );

  log.info({ botId, organizationId }, "Widget token minted");

  return {
    token,
    expiresIn: "12h",
    botId: bot.id,
  };
};

export const mintPublicWidgetToken = async (
  botId: string,
  origin?: string
) => {
  const bot = await prisma.bot.findUnique({
    where: { id: botId },
  });

  if (!bot) {
    throw new NotFoundError("bot");
  }

  if (bot.allowedDomains.length > 0) {
    assertDomainAllowed(bot.allowedDomains, origin);
  }

  return mintWidgetToken(bot.organizationId, bot.id);
};

export const verifyWidgetToken = (token: string): WidgetTokenPayload => {
  try {
    const decoded = jwt.verify(token, getWidgetSecret()) as WidgetTokenPayload;
    if (decoded.typ !== "widget" || !decoded.botId || !decoded.organizationId) {
      throw new AuthError("INVALID_TOKEN", "Invalid widget token.");
    }
    return decoded;
  } catch {
    throw new AuthError("INVALID_TOKEN", "Invalid or expired widget token.");
  }
};

export const assertDomainAllowed = (
  allowedDomains: string[],
  originHeader?: string | string[]
) => {
  if (!allowedDomains.length) {
    return;
  }

  const origin = Array.isArray(originHeader)
    ? originHeader[0]
    : originHeader;

  if (!origin) {
    throw new ValidationError(
      "This bot only accepts requests from allowed domains."
    );
  }

  let hostname: string;
  try {
    hostname = new URL(origin).hostname.toLowerCase();
  } catch {
    throw new ValidationError("Invalid Origin header.");
  }

  const allowed = allowedDomains.some((domain) => {
    const normalized = domain.trim().toLowerCase().replace(/^https?:\/\//, "");
    const hostOnly = normalized.split("/")[0]?.replace(/:\d+$/, "") ?? "";
    return hostname === hostOnly || hostname.endsWith(`.${hostOnly}`);
  });

  if (!allowed) {
    throw new AuthError(
      "FORBIDDEN",
      "This domain is not allowed to use this chatbot."
    );
  }
};
