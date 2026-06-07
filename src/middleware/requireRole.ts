import { Request, Response, NextFunction } from "express";

import { OrgRole } from "@/generated/prisma/client";
import { AuthError } from "@/errors";

export const requireRole = (...roles: OrgRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.ctx) {
        throw new AuthError("UNAUTHORIZED");
      }

      if (!roles.includes(req.ctx.role)) {
        throw new AuthError(
          "FORBIDDEN",
          "Your role does not allow this action."
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
