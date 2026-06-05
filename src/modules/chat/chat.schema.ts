import { z } from "zod";

export const askQuestionSchema = z.object({
  question: z.string().trim().min(1, "question cannot be empty"),
  conversationId: z.string().trim().min(1).optional(),
  visitorId: z.string().trim().min(1).optional(),
});

export type AskQuestionInput = z.infer<typeof askQuestionSchema>;
