import { Router } from "express";

import { authenticateChatAccess } from "@/middleware/authenticateChatAccess";
import {
  chatGeneralRateLimit,
  chatMessageRateLimit,
} from "@/middleware/rateLimit";

import {
  askQuestionController,
  createSessionController,
  getHistoryController,
  streamMessageController,
  submitFeedbackController,
} from "./chat.controller";

const router = Router();

router.use(authenticateChatAccess);
router.use(chatGeneralRateLimit);

router.post("/session", createSessionController);
router.post("/message", chatMessageRateLimit, askQuestionController);
router.post("/message/stream", chatMessageRateLimit, streamMessageController);
router.get("/history/:conversationId", getHistoryController);
router.post("/feedback", submitFeedbackController);

export default router;
