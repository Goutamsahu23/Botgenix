import { raw, Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";
import { sendErrorResponse, ValidationError } from "@/errors";
import { logoMediaTypes, maxLogoBytes, replaceBotLogo } from "./botLogo.service";

import {
  createBotController,
  getBotsController,
  getBotController,
  updateBotController,
  deleteBotController,
} from "./bots.controller";

const router = Router();
const parseLogo = raw({ type: logoMediaTypes, limit: maxLogoBytes });

router.use(authenticate);
router.use(resolveOrg);

router.post("/", createBotController);

router.get("/", getBotsController);

router.get("/:id", getBotController);

router.patch("/:id", updateBotController);

router.put("/:id/logo", (req, res, next) => {
  parseLogo(req, res, (error) => {
    if (error?.type === "entity.too.large") {
      return sendErrorResponse(res, new ValidationError("The business logo must be 1 MB or smaller."));
    }
    next(error);
  });
}, async (req, res) => {
  try {
    if (!Buffer.isBuffer(req.body)) throw new ValidationError("Upload a PNG, JPEG or WebP logo up to 1 MB.");
    const data = await replaceBotLogo(req.ctx!.org.id, req.params.id, req.body, req.headers["content-type"]?.split(";")[0]);
    return res.json({ success: true, data });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
});

router.delete("/:id/logo", async (req, res) => {
  try {
    const data = await replaceBotLogo(req.ctx!.org.id, req.params.id);
    return res.json({ success: true, data });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
});

router.delete("/:id", deleteBotController);

export default router;
