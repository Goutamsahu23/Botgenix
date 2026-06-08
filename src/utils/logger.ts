import pino, { type Logger } from "pino";

import { env } from "@/config";
import type { AppError } from "@/errors/AppError";

const isDevelopment = env.NODE_ENV === "development";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? (isDevelopment ? "debug" : "info"),
  ...(isDevelopment
    ? {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
          },
        },
      }
    : {}),
});

export const createModuleLogger = (module: string) =>
  logger.child({ module });

export const logAppError = (
  error: AppError,
  options: {
    reqLog?: Logger;
    context?: Record<string, unknown>;
  } = {}
) => {
  const log = options.reqLog ?? logger;
  const payload = {
    code: error.code,
    statusCode: error.statusCode,
    operational: error.isOperational,
    ...options.context,
  };

  if (!error.isOperational || error.statusCode >= 500) {
    log.error({ err: error, ...payload }, error.message);
    return;
  }

  log.warn(payload, error.message);
};
