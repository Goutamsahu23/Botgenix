import { z } from "zod";

export const createSessionSchema = z.object({
  visitorId: z.string().trim().min(1).optional(),
});

export const askQuestionSchema = z.object({
  question: z.string().trim().min(1, "question cannot be empty"),
  conversationId: z.string().trim().min(1, "conversationId is required"),
  visitorId: z.string().trim().min(1).optional(),
});

export const messageFeedbackSchema = z.object({
  messageId: z.string().trim().min(1),
  rating: z.enum(["THUMBS_UP", "THUMBS_DOWN"]),
  comment: z.string().trim().optional(),
});

export type AskQuestionInput = z.infer<typeof askQuestionSchema>;
