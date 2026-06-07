import { z } from "zod";

export const analyticsQuerySchema = z.object({
  botId: z.string().trim().min(1).optional(),
  days: z.coerce.number().int().min(1).max(365).default(30),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;
