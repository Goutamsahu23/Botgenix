import { Router } from "express";

import { authenticateApiKey }
  from "@/middleware/authenticateApiKey";

import { askQuestionController }
  from "./chat.controller";

const router = Router();

router.post(
  "/message",
  authenticateApiKey,
  askQuestionController
);

export default router;