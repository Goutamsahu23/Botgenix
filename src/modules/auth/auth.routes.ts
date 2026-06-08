import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import {
  authLoginRateLimit,
  authRegisterRateLimit,
} from "@/middleware/rateLimit";
import { resolveOrg } from "@/middleware/resolveOrg";
import { requireRole } from "@/middleware/requireRole";

import {
  adminOnly,
  getMe,
  getOrgContext,
  login,
  logout,
  register,
} from "./auth.controller";

const router = Router();

router.post("/register", authRegisterRateLimit, register);
router.post("/login", authLoginRateLimit, login);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);
router.get("/org-context", authenticate, resolveOrg, getOrgContext);
router.get(
  "/admin-only",
  authenticate,
  resolveOrg,
  requireRole("OWNER", "ADMIN"),
  adminOnly
);

export default router;
