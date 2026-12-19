import type { Request, Response } from "express";
import { z } from "zod";

import { prisma } from "@/config/database";
import { NotFoundError, sendErrorResponse } from "@/errors";

const ratingSchema = z.object({
  conversationId: z.string().min(1).max(100),
  score: z.number().int().min(1).max(5),
});

export async function rateConversation(req: Request, res: Response) {
  try {
    const { conversationId, score } = ratingSchema.parse(req.body);
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        organizationId: req.organization!.id,
        botId: req.bot!.id,
        messages: { some: { role: "ASSISTANT" } },
      },
      select: { id: true },
    });
    if (!conversation) throw new NotFoundError("completed conversation");

    const rating = await prisma.conversationRating.upsert({
      where: { conversationId },
      create: { conversationId, score },
      update: { score },
      select: { score: true },
    });
    return res.json({ success: true, data: rating });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}
