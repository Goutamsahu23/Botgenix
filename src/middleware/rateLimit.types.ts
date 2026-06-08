import { Request } from "express";

export type RateLimitOptions = {
  windowMs: number;
  max: number;
  keyPrefix: string;
  keyGenerator: (req: Request) => string;
  message?: string;
};
