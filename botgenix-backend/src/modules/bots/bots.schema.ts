import { z } from "zod";

export const createBotSchema = z.object({
  name: z.string().min(2),

  description: z.string().optional(),

  welcomeMessage: z.string().optional(),

  themeColor: z.string().optional(),

  allowedDomains: z.array(z.string()).default([]),
});

export const updateBotSchema =
  createBotSchema.extend({ allowedDomains: z.array(z.string()).optional() }).partial();
