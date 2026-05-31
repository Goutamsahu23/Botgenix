import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";

import {
  getCurrentOrg,
  updateCurrentOrg,
  getMembers,
  createOrg,
} from "./organizations.controller";

const router = Router();

router.use(authenticate);

router.post(
  "/create-org",
  createOrg
);

router.use(resolveOrg);

router.get("/current", getCurrentOrg);

router.patch("/current", updateCurrentOrg);

router.get("/members", getMembers);

export default router;