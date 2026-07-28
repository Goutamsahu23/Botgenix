import { SubscriptionStatus } from "@/generated/prisma/client";

export const ACTIVE_SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
  "ACTIVE",
  "PAST_DUE",
];
