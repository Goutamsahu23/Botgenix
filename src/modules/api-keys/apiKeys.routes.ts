import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";

import {
  createApiKeyController,
  getApiKeysController,
  deleteApiKeyController,
} from "./apiKeys.controller";

const router = Router();

router.use(authenticate);
router.use(resolveOrg);

router.post(
  "/bots/:botId/api-keys",
  createApiKeyController
);

router.get(
  "/bots/:botId/api-keys",
  getApiKeysController
);

router.delete(
  "/api-keys/:id",
  deleteApiKeyController
);

export default router;