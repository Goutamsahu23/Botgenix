import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";

import {
  createBotController,
  getBotsController,
  getBotController,
  updateBotController,
  deleteBotController,
} from "./bots.controller";

const router = Router();

router.use(authenticate);
router.use(resolveOrg);

router.post("/", createBotController);

router.get("/", getBotsController);

router.get("/:id", getBotController);

router.patch("/:id", updateBotController);

router.delete("/:id", deleteBotController);

export default router;