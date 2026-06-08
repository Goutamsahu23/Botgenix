import type { CookieOptions } from "express";

export const BCRYPT_SALT_ROUNDS = 10;

export const AUTH_COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export const AUTH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  maxAge: AUTH_COOKIE_MAX_AGE_MS,
};
