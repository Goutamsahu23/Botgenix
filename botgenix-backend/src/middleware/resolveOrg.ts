import { Request, Response, NextFunction } from "express";

import { prisma } from "@/config/database";
import { AuthError, ValidationError } from "@/errors";

export const resolveOrg = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AuthError("UNAUTHORIZED");
    }

    const orgId = req.headers["x-org-id"] as string;

    if (!orgId) {
      throw new ValidationError(
        "Organization ID is required. Send it in the x-org-id header.",
        { field: "x-org-id" }
      );
    }

    const membership = await prisma.orgMember.findFirst({
      where: {
        userId: req.user.id,
        organizationId: orgId,
      },
      include: {
        organization: true,
      },
    });

    if (!membership) {
      throw new AuthError("ACCESS_DENIED");
    }

    req.ctx = {
      user: req.user,
      org: membership.organization,
      role: membership.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};
