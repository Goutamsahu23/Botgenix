import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { env } from "@/config";
import { prisma } from "@/config/database";
import { AuthError } from "@/errors";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      throw new AuthError("UNAUTHORIZED");
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AuthError("INVALID_TOKEN");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
