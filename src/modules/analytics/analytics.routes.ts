import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";
import { requireRole } from "@/middleware/requireRole";

import {
  getFailedQueriesController,
  getOverviewController,
  getTopQueriesController,
  getUsageChartsController,
} from "./analytics.controller";

const router = Router();

router.use(authenticate);
router.use(resolveOrg);
router.use(requireRole("OWNER", "ADMIN"));

router.get("/overview", getOverviewController);
router.get("/top-queries", getTopQueriesController);
router.get("/failed-queries", getFailedQueriesController);
router.get("/usage", getUsageChartsController);

export default router;
