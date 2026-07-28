import { Request, Response } from "express";

import { sendErrorResponse } from "@/errors";
import { createModuleLogger } from "@/utils/logger";
import { toPublicUser } from "@/utils/serialize";
import { registerUser, loginUser } from "@/modules/auth/auth.service";
import { loginSchema, registerSchema } from "./auth.schema";
import { clearAuthCookie, setAuthCookie } from "./auth.utils";

const log = createModuleLogger("auth");

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);
    const result = await registerUser({ name, email, password });

    setAuthCookie(res, result.token);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: { user: result.user },
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await loginUser(email, password);

    setAuthCookie(res, result.token);

    return res.json({
      success: true,
      data: { user: result.user },
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const logout = async (req: Request, res: Response) => {
  clearAuthCookie(res);

  log.info({ userId: req.user?.id }, "User logged out");

  return res.status(200).json({
    success: true,
    message: "You have been signed out successfully.",
  });
};

export const getMe = async (req: Request, res: Response) => {
  return res.json({
    success: true,
    data: { user: toPublicUser(req.user!) },
  });
};

export const getOrgContext = async (req: Request, res: Response) => {
  return res.json({
    success: true,
    data: {
      ctx: {
        user: toPublicUser(req.ctx!.user),
        org: req.ctx!.org,
        role: req.ctx!.role,
      },
    },
  });
};

export const adminOnly = async (_req: Request, res: Response) => {
  return res.json({
    success: true,
    message: "Admin access granted",
  });
};
