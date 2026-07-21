import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";
import { requireRole } from "@/middleware/requireRole";

import {
  getCurrentOrg,
  updateCurrentOrg,
  getMembers,
  createOrg,
  listOrgs,
  inviteMember,
  updateMember,
  removeMember,
} from "./organizations.controller";

const router = Router();

router.use(authenticate);

router.post("/create-org", createOrg);
router.get("/", listOrgs);

router.use(resolveOrg);

router.get("/current", getCurrentOrg);
router.patch("/current", requireRole("OWNER", "ADMIN"), updateCurrentOrg);
router.get("/members", getMembers);
router.post("/members", requireRole("OWNER", "ADMIN"), inviteMember);
router.patch(
  "/members/:memberId",
  requireRole("OWNER", "ADMIN"),
  updateMember
);
router.delete(
  "/members/:memberId",
  requireRole("OWNER", "ADMIN"),
  removeMember
);

export default router;
