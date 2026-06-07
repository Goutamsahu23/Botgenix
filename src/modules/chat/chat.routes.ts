import { Router } from "express";

import { authenticateApiKey } from "@/middleware/authenticateApiKey";

import {
  askQuestionController,
  createSessionController,
  getHistoryController,
  streamMessageController,
  submitFeedbackController,
} from "./chat.controller";

const router = Router();

router.use(authenticateApiKey);

router.post("/session", createSessionController);
router.post("/message", askQuestionController);
router.post("/message/stream", streamMessageController);
router.get("/history/:conversationId", getHistoryController);
router.post("/feedback", submitFeedbackController);

export default router;
