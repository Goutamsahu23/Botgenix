import { SubscriptionStatus } from "@/generated/prisma/client";

export type OrgLimits = {
  planId: string;
  planName: string;
  planSlug: string;
  canCustomizeBot: boolean;
  maxBots: number;
  maxDocuments: number;
  maxMessages: number;
  maxStorageBytes: number;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  status: SubscriptionStatus;
};

export type OrgUsage = {
  bots: number;
  documents: number;
  messages: number;
  storageBytes: number;
};
