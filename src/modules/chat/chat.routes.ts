import { Router } from "express";

import { authenticateApiKey } from "@/middleware/authenticateApiKey";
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

router.use(authenticateApiKey);
router.use(chatGeneralRateLimit);

router.post("/session", createSessionController);
router.post("/message", chatMessageRateLimit, askQuestionController);
router.post("/message/stream", chatMessageRateLimit, streamMessageController);
router.get("/history/:conversationId", getHistoryController);
router.post("/feedback", submitFeedbackController);

export default router;
