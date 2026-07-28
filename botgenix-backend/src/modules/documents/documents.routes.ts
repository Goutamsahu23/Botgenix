import { Router, raw } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";

import {
  generateUploadController,
  uploadDocumentController,
  confirmUploadController,
  getDocumentsController,
  deleteDocumentController,
  getDocumentController,
} from "./documents.controller";

const router = Router();

router.use(authenticate);
router.use(resolveOrg);

router.post("/generate-upload-url", generateUploadController);
router.post(
  "/upload",
  raw({
    type: ["application/pdf", "application/octet-stream"],
    limit: "25mb",
  }),
  uploadDocumentController
);
router.post("/:id/confirm-upload", confirmUploadController);
router.get("/bots/:botId", getDocumentsController);
router.get("/:id", getDocumentController);
router.delete("/:id", deleteDocumentController);

export default router;
