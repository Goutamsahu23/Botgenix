import type { CookieOptions } from "express";

import { env } from "@/config";

export const BCRYPT_SALT_ROUNDS = 10;

export const AUTH_COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const isProduction = env.NODE_ENV === "production";

export const AUTH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: AUTH_COOKIE_MAX_AGE_MS,
};
