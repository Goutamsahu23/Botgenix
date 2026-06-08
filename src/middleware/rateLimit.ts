import {
  AUTH_LOGIN_RATE_LIMIT,
  AUTH_REGISTER_RATE_LIMIT,
  CHAT_GENERAL_RATE_LIMIT,
  CHAT_MESSAGE_RATE_LIMIT,
} from "./rateLimit.constants";
import {
  botIdKey,
  createRateLimiter,
  getClientIp,
} from "./rateLimit.utils";

export { getClientIp, createRateLimiter } from "./rateLimit.utils";
export type { RateLimitOptions } from "./rateLimit.types";

export const authRegisterRateLimit = createRateLimiter({
  ...AUTH_REGISTER_RATE_LIMIT,
  keyGenerator: getClientIp,
});

export const authLoginRateLimit = createRateLimiter({
  ...AUTH_LOGIN_RATE_LIMIT,
  keyGenerator: getClientIp,
});

export const chatGeneralRateLimit = createRateLimiter({
  ...CHAT_GENERAL_RATE_LIMIT,
  keyGenerator: botIdKey,
});

export const chatMessageRateLimit = createRateLimiter({
  ...CHAT_MESSAGE_RATE_LIMIT,
  keyGenerator: botIdKey,
});
