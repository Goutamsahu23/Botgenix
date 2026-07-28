import type { Logger } from "pino";

import {
  Organization,
  OrgRole,
  Bot,
} from "@/generated/prisma/client";
import type { PublicUser } from "@/utils/serialize";

declare global {
  namespace Express {
    interface Request {
      log: Logger;
      user?: PublicUser;
      bot?: Bot;
      organization?: Organization;
      widgetAuth?: {
        botId: string;
        organizationId: string;
        source: "api-key" | "widget-token";
      };
      ctx?: {
        user: PublicUser;
        org: Organization;
        role: OrgRole;
      };
    }
  }
}

export {};
