import { SubscriptionStatus } from "@/generated/prisma/client";

/** Kept for compatibility with older Stripe-shaped helpers. */
export type StripeSubscriptionStatus = SubscriptionStatus;

export const mapStripeStatus = (status: string): StripeSubscriptionStatus => {
  switch (status) {
    case "active":
    case "ACTIVE":
      return "ACTIVE";
    case "past_due":
    case "PAST_DUE":
      return "PAST_DUE";
    default:
      return "CANCELED";
  }
};
