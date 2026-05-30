import {
    createBotRepo,
    getBotsRepo,
    getBotByIdRepo,
    updateBotRepo,
    deleteBotRepo,
  } from "./bots.repository";
  
  export const createBot = async (
    organizationId: string,
    data: any
  ) => {
    return createBotRepo(
      organizationId,
      data
    );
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