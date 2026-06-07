import { Request, Response } from "express";

import { sendErrorResponse } from "@/errors";
import { registerUser, loginUser } from "@/modules/auth/auth.service";
import { loginSchema, registerSchema } from "./auth.schema";

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);
    const result = await registerUser({ name, email, password });

    res.cookie("token", result.token, {
      httpOnly: true,
      secure: false,
      maxAge: 30 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: result.user,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await loginUser(email, password);

    res.cookie("token", result.token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      success: true,
      user: result.user,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const logout = async (_req: Request, res: Response) => {
  res.clearCookie("token");

  return res.status(200).json({
    success: true,
    message: "You have been signed out successfully.",
  });
};
