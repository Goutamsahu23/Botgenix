import { z } from "zod";

export const checkoutSchema = z.object({
  planId: z.string().trim().min(1),
});

export const verifyPaymentSchema = z.object({
  planId: z.string().trim().min(1),
  razorpayOrderId: z.string().trim().min(1),
  razorpayPaymentId: z.string().trim().min(1),
  razorpaySignature: z.string().trim().min(1),
});

export const updatePlanStripeSchema = z.object({
  stripeProductId: z.string().trim().min(1).optional(),
  stripePriceId: z.string().trim().min(1).optional(),
});
