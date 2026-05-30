import { z } from "zod";

export const generateUploadSchema =
  z.object({
    fileName: z.string(),

    contentType: z.string(),

    botId: z.string(),
  });