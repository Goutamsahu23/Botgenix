import { Request, Response, NextFunction } from "express";

import { redis } from "@/config/redis";
import { RateLimitError } from "@/errors";
import { logger } from "@/utils/logger";

import { RATE_LIMIT_DEFAULT_MESSAGE } from "./rateLimit.constants";
import type { RateLimitOptions } from "./rateLimit.types";

export const getClientIp = (req: Request): string =>
  req.ip || req.socket.remoteAddress || "unknown";

export const botIdKey = (req: Request) => req.bot?.id ?? getClientIp(req);

export const createRateLimiter = (options: RateLimitOptions) => {
  const {
    windowMs,
    max,
    keyPrefix,
    keyGenerator,
    message = RATE_LIMIT_DEFAULT_MESSAGE,
  } = options;

  const windowSec = Math.ceil(windowMs / 1000);

  return async (req: Request, res: Response, next: NextFunction) => {
    const key = `${keyPrefix}:${keyGenerator(req)}`;

    try {
      const count = await redis.incr(key);

      let ttl = await redis.ttl(key);

      if (count === 1 || ttl === -1) {
        await redis.expire(key, windowSec);
        ttl = windowSec;
      }

      const remaining = Math.max(0, max - count);

      res.setHeader("X-RateLimit-Limit", String(max));
      res.setHeader("X-RateLimit-Remaining", String(remaining));

      if (ttl > 0) {
        res.setHeader(
          "X-RateLimit-Reset",
          String(Math.ceil(Date.now() / 1000) + ttl)
        );
      }

      if (count > max) {
        const retryAfter = Math.max(ttl, 1);
        res.setHeader("Retry-After", String(retryAfter));
        return next(new RateLimitError(message, retryAfter));
      }

      next();
    } catch (error) {
      logger.warn({ err: error, key }, "Rate limit check failed; allowing request");
      next();
    }
  };
};
