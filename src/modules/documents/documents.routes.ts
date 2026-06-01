import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";

import {
  generateUploadController,
  confirmUploadController,
  getDocumentsController,
} from "./documents.controller";

const router = Router();

router.use(authenticate);
router.use(resolveOrg);

router.post("/generate-upload-url", generateUploadController);

router.post("/:id/confirm-upload", confirmUploadController);

router.get("/bots/:botId", getDocumentsController);

export default router;