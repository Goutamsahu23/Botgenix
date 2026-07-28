const isProduction = process.env.NODE_ENV === "production";

export const RATE_LIMIT_DEFAULT_MESSAGE =
  "Too many requests. Please slow down and try again shortly.";

export const AUTH_REGISTER_RATE_LIMIT = {
  windowMs: 60 * 60 * 1000,
  max: isProduction ? 5 : 100,
  keyPrefix: "rl:auth:register",
  message:
    "Too many registration attempts from this address. Please try again in an hour.",
} as const;

export const AUTH_LOGIN_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  max: isProduction ? 10 : 100,
  keyPrefix: "rl:auth:login",
  message:
    "Too many login attempts. Please wait a few minutes before trying again.",
} as const;

export const CHAT_GENERAL_RATE_LIMIT = {
  windowMs: 60 * 1000,
  max: 120,
  keyPrefix: "rl:chat",
  message:
    "This bot is receiving too many requests. Please try again in a moment.",
} as const;

export const CHAT_MESSAGE_RATE_LIMIT = {
  windowMs: 60 * 1000,
  max: 40,
  keyPrefix: "rl:chat:message",
  message:
    "Message rate limit exceeded. Please wait before sending another message.",
} as const;
