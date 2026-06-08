import { generateApiKey } from "@/utils/generateApiKey";
import { hashKey } from "@/utils/hashKey";
import { createModuleLogger } from "@/utils/logger";

import { API_KEY_PREFIX_LENGTH } from "./apiKeys.constants";
import {
  createApiKeyRepo,
  getBotApiKeysRepo,
  deleteApiKeyRepo,
} from "./apiKeys.repository";

const log = createModuleLogger("api-keys");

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
    keyPrefix: rawKey.slice(0, API_KEY_PREFIX_LENGTH),
  });

  log.info(
    {
      organizationId,
      botId,
      apiKeyId: apiKey.id,
      keyPrefix: apiKey.keyPrefix,
      name,
    },
    "API key created"
  );

  return {
    apiKey,
    rawKey,
  };
};

export const getBotApiKeys = async (
  organizationId: string,
  botId: string
) => {
  return getBotApiKeysRepo(organizationId, botId);
};

export const deleteApiKey = async (
  organizationId: string,
  id: string
) => {
  const result = await deleteApiKeyRepo(organizationId, id);

  log.info({ organizationId, apiKeyId: id }, "API key deleted");

  return result;
};
