import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";

import {
  createApiKeyController,
  getApiKeysController,
  deleteApiKeyController,
} from "./apiKeys.controller";

const router = Router();

// Scope auth to these routes only — never apply resolveOrg to all /api/v1/*
router.post(
  "/bots/:botId/api-keys",
  authenticate,
  resolveOrg,
  createApiKeyController
);

router.get(
  "/bots/:botId/api-keys",
  authenticate,
  resolveOrg,
  getApiKeysController
);

router.delete(
  "/api-keys/:id",
  authenticate,
  resolveOrg,
  deleteApiKeyController
);

export default router;