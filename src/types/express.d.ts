import {
  User,
  Organization,
  OrgRole,
  Bot
} from "@/generated/prisma/client";


declare global {
  namespace Express {
    interface Request {
      user?: User;
      bot?: Bot;
      organization?: Organization;
      ctx?: {
        user: User;
        org: Organization;
        role: OrgRole;
      };
    }
  }
}

export {};