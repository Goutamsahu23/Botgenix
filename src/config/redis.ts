import Redis from "ioredis";
import type { ConnectionOptions } from "bullmq";

export const redisConnection: ConnectionOptions = process.env.REDIS_URL
  ? { url: process.env.REDIS_URL }
  : { host: "127.0.0.1", port: 6379 };

export const redis = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL)
  : new Redis({ host: "127.0.0.1", port: 6379 });
