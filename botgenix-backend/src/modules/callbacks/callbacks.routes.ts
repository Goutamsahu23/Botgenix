import { Router } from "express";
import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "@/config/database";
import { NotFoundError, sendErrorResponse } from "@/errors";
import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";
import { offersCallback } from "@/modules/chat/chat.constants";

const statusSchema = z.enum(["PENDING", "CALLED", "CLOSED"]);
const requestSchema = z.object({
  conversationId: z.string().min(1).max(100),
  messageId: z.string().min(1).max(100),
  name: z.string().trim().min(1).max(100).optional(),
  email: z.email().max(254).optional(),
  phone: z.string().trim().max(40).regex(/^\+?[\d ().-]+$/).refine(
    (value) => /^\d{7,15}$/.test(value.replace(/\D/g, "")),
    "Enter a phone number with 7 to 15 digits."
  ),
});

export async function requestCallback(req: Request, res: Response) {
  try {
    const { conversationId, messageId, ...contact } = requestSchema.parse(req.body);
    const message = await prisma.message.findFirst({
      where: {
        id: messageId,
        role: "ASSISTANT",
        conversationId,
        conversation: { organizationId: req.organization!.id, botId: req.bot!.id },
      },
      select: { content: true, createdAt: true },
    });
    if (!message || !offersCallback(message.content)) throw new NotFoundError("callback offer");

    const questions = await prisma.message.findMany({
      where: { conversationId, role: "USER", createdAt: { lte: message.createdAt } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 4,
      select: { content: true },
    });
    const [issue, ...earlier] = questions.map(({ content }) => content.trim().slice(0, 500));
    if (!issue) throw new NotFoundError("callback issue");
    const summary = [
      ...earlier.reverse().map((question) => `Earlier question: ${question}`),
      "The assistant could not answer the latest question from its knowledge base. The visitor requested a callback.",
    ].join("\n");

    await prisma.callbackRequest.createMany({
      data: [{ messageId, ...contact, issue, summary }],
      skipDuplicates: true,
    });
    return res.status(202).json({ success: true, data: { requested: true } });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

const router = Router();
router.use(authenticate, resolveOrg);

router.get("/", async (req, res) => {
  try {
    const { status, page } = z.object({
      status: statusSchema.optional(),
      page: z.coerce.number().int().min(1).max(10_000).default(1),
    }).parse(req.query);
    const pageSize = 20;
    const requests = await prisma.callbackRequest.findMany({
      where: { status, message: { conversation: { organizationId: req.ctx!.org.id } } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize + 1,
      include: { message: { select: { conversation: { select: { bot: { select: { name: true } } } } } } },
    });
    const items = requests.slice(0, pageSize).map(({ message, messageId: _, ...request }) => ({
      ...request,
      botName: message.conversation.bot.name,
    }));
    return res.json({ success: true, data: { items, hasMore: requests.length > pageSize } });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = z.object({ id: z.string().min(1).max(100) }).parse(req.params);
    const { status } = z.object({ status: statusSchema }).parse(req.body);
    const updated = await prisma.callbackRequest.updateMany({
      where: { id, message: { conversation: { organizationId: req.ctx!.org.id } } },
      data: { status },
    });
    if (!updated.count) throw new NotFoundError("callback request");
    return res.json({ success: true, data: { id, status } });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
});

export default router;
