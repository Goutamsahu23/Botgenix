import type { Logger } from "pino";

import {
  User,
  Organization,
  OrgRole,
  Bot,
} from "@/generated/prisma/client";

declare global {
  namespace Express {
    interface Request {
      log: Logger;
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
