import jwt, { type SignOptions } from "jsonwebtoken";
import type { Response } from "express";

import { env } from "@/config";
import { toPublicUser } from "@/utils/serialize";

import { AUTH_COOKIE_OPTIONS } from "./auth.constants";

export const generateToken = (user: { id: string; email: string }) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );
};

export const setAuthCookie = (res: Response, token: string) => {
  res.cookie("token", token, AUTH_COOKIE_OPTIONS);
};

export const clearAuthCookie = (res: Response) => {
  res.clearCookie("token", {
    httpOnly: AUTH_COOKIE_OPTIONS.httpOnly,
    secure: AUTH_COOKIE_OPTIONS.secure,
    sameSite: AUTH_COOKIE_OPTIONS.sameSite,
  });
};

export { toPublicUser };
