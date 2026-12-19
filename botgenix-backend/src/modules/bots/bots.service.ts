import {
  createBotRepo,
  getBotsRepo,
  getBotByIdRepo,
  updateBotRepo,
  deleteBotRepo,
} from "./bots.repository";
import { assertCanCreateBot, assertCanCustomizeBot } from "@/services/limits/limit.service";
import { NotFoundError } from "@/errors";
import { createModuleLogger } from "@/utils/logger";
import type { z } from "zod";
import type { createBotSchema, updateBotSchema } from "./bots.schema";
import { cleanUpBotLogo } from "./botLogo.service";

const log = createModuleLogger("bots");

type CreateBotInput = z.infer<typeof createBotSchema>;
type UpdateBotInput = z.infer<typeof updateBotSchema>;

export const createBot = async (
  organizationId: string,
  data: CreateBotInput
) => {
  await assertCanCreateBot(organizationId);
  if (data.welcomeMessage !== undefined || data.themeColor !== undefined) {
    await assertCanCustomizeBot(organizationId);
  }

  const bot = await createBotRepo(organizationId, {
    name: data.name,
    description: data.description,
    welcomeMessage: data.welcomeMessage,
    themeColor: data.themeColor,
    allowedDomains: data.allowedDomains ?? [],
  });

  log.info(
    { organizationId, botId: bot.id, name: bot.name },
    "Bot created"
  );

  return bot;
};

export const getBots = async (organizationId: string) => {
  return getBotsRepo(organizationId);
};

export const getBotById = async (organizationId: string, botId: string) => {
  const bot = await getBotByIdRepo(organizationId, botId);
  if (!bot) {
    throw new NotFoundError("bot");
  }
  return bot;
};

export const updateBot = async (
  organizationId: string,
  botId: string,
  data: UpdateBotInput
) => {
  await getBotById(organizationId, botId);
  if (data.welcomeMessage !== undefined || data.themeColor !== undefined) {
    await assertCanCustomizeBot(organizationId);
  }

  return updateBotRepo(organizationId, botId, {
    ...(data.name !== undefined ? { name: data.name } : {}),
    ...(data.description !== undefined
      ? { description: data.description }
      : {}),
    ...(data.welcomeMessage !== undefined
      ? { welcomeMessage: data.welcomeMessage }
      : {}),
    ...(data.themeColor !== undefined ? { themeColor: data.themeColor } : {}),
    ...(data.allowedDomains !== undefined
      ? { allowedDomains: data.allowedDomains }
      : {}),
  });
};

export const deleteBot = async (organizationId: string, botId: string) => {
  await getBotById(organizationId, botId);
  const deleted = await deleteBotRepo(organizationId, botId);
  if (deleted) await cleanUpBotLogo(deleted.logoPublicId);
  return deleted;
};
