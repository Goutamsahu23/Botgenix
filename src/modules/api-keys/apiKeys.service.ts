import {
    createApiKeyRepo,
    getBotApiKeysRepo,
    deleteApiKeyRepo,
  } from "./apiKeys.repository";
  
  import { generateApiKey } from "@/utils/generateApiKey";
  import { hashKey } from "@/utils/hashKey";
  
  export const createApiKey = async (
    organizationId: string,
    botId: string,
    name: string
  ) => {
    const rawKey = generateApiKey();
  
    const keyHash = hashKey(rawKey);
  
    const apiKey = await createApiKeyRepo({
      organizationId,
      botId,
      name,
      keyHash,
      keyPrefix: rawKey.slice(0, 12),
    });
  
    return {
      apiKey,
      rawKey,
    };
  };
  
  export const getBotApiKeys = async (
    organizationId: string,
    botId: string
  ) => {
    return getBotApiKeysRepo(
      organizationId,
      botId
    );
  };
  
  export const deleteApiKey = async (
    organizationId: string,
    id: string
  ) => {
    return deleteApiKeyRepo(
      organizationId,
      id
    );
  };