import {
  Request,
  Response,
  NextFunction,
} from "express";

import { OrgRole } from "@/generated/prisma/client";

export const requireRole = (
  ...roles: OrgRole[]
) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.ctx) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!roles.includes(req.ctx.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    next();
  };
};