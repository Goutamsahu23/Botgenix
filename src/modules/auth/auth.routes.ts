import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";
import { requireRole } from "@/middleware/requireRole";

import {
  register,
  login,
  logout,
} from "./auth.controller";

const router = Router();

router.post("/register", register);

router.post("/login", login);

router.post("/logout", authenticate, logout);

router.get("/me", authenticate, async (req, res) => {
  return res.json({
    success: true,
    user: req.user,
  });
});

router.get(
  "/org-context",
  authenticate,
  resolveOrg,
  async (req, res) => {
    return res.json({
      success: true,
      ctx: req.ctx,
    });
  }
);

router.get(
  "/admin-only",
  authenticate,
  resolveOrg,
  requireRole("OWNER", "ADMIN"),
  async (req, res) => {
    return res.json({
      success: true,
      message: "Admin access granted",
    });
  }
);

export default router;