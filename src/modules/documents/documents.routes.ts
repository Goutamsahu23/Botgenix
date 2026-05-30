import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";

import {
  generateUploadController,
  getDocumentsController,
} from "./documents.controller";

const router = Router();

router.use(authenticate);
router.use(resolveOrg);

router.post(
  "/generate-upload-url",
  generateUploadController
);

router.get(
  "/bots/:botId",
  getDocumentsController
);

export default router;