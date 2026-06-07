import { z } from "zod";

export const checkoutSchema = z.object({
  planId: z.string().trim().min(1),
});

export const updatePlanStripeSchema = z.object({
  stripeProductId: z.string().trim().min(1).optional(),
  stripePriceId: z.string().trim().min(1).optional(),
});
