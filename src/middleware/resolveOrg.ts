import {
    Request,
    Response,
    NextFunction,
  } from "express";
  
  import { prisma } from "@/config/database";
  
  export const resolveOrg = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }
  
      const orgId = req.headers["x-org-id"] as string;
  
      if (!orgId) {
        return res.status(400).json({
          success: false,
          message: "Organization ID missing",
        });
      }
  
      const membership =
        await prisma.orgMember.findFirst({
          where: {
            userId: req.user.id,
            organizationId: orgId,
          },
          include: {
            organization: true,
          },
        });
  
      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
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