import { z } from "zod";

export const generateUploadSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.literal("application/pdf"),
  botId: z.string().min(1),
  fileSizeBytes: z.number().int().positive().max(25 * 1024 * 1024).optional(),
});