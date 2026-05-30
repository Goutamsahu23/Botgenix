import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";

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

export default router;