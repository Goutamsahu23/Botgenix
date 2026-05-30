import {
  User,
  Organization,
  OrgRole,
} from "@/generated/prisma/client";

declare global {
  namespace Express {
    interface Request {
      user?: User;

      ctx?: {
        user: User;
        org: Organization;
        role: OrgRole;
      };
    }
  }
}

export {};