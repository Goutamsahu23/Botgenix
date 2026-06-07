import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";
import { requireRole } from "@/middleware/requireRole";

import {
  createCheckoutController,
  createPortalController,
  getSubscriptionController,
  listPlansController,
} from "./billing.controller";

const router = Router();

router.get("/plans", listPlansController);

router.use(authenticate);
router.use(resolveOrg);

router.get("/subscription", getSubscriptionController);

router.post(
  "/checkout",
  requireRole("OWNER", "ADMIN"),
  createCheckoutController
);

router.post(
  "/portal",
  requireRole("OWNER", "ADMIN"),
  createPortalController
);

export default router;
