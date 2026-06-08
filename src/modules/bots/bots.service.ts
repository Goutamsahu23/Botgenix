import {
    createBotRepo,
    getBotsRepo,
    getBotByIdRepo,
    updateBotRepo,
    deleteBotRepo,
  } from "./bots.repository";
  import { assertCanCreateBot } from "@/services/limits/limit.service";
  import { createModuleLogger } from "@/utils/logger";

  const log = createModuleLogger("bots");

  export const createBot = async (
    organizationId: string,
    data: any
  ) => {
    await assertCanCreateBot(organizationId);

    const bot = await createBotRepo(organizationId, data);

    log.info(
      { organizationId, botId: bot.id, name: bot.name },
      "Bot created"
    );

    return bot;
  };
  
  export const getBots = async (
    organizationId: string
  ) => {
    return getBotsRepo(organizationId);
  };
  
  export const getBotById = async (
    organizationId: string,
    botId: string
  ) => {
    return getBotByIdRepo(
      organizationId,
      botId
    );
  };
  
  export const updateBot = async (
    organizationId: string,
    botId: string,
    data: any
  ) => {
    return updateBotRepo(
      organizationId,
      botId,
      data
    );
  };
  
  export const deleteBot = async (
    organizationId: string,
    botId: string
  ) => {
    return deleteBotRepo(
      organizationId,
      botId
    );
  };