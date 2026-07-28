import { Router } from "express";

import { authenticate } from "@/middleware/authenticate";
import { resolveOrg } from "@/middleware/resolveOrg";

import {
  getWidgetConfigController,
  mintWidgetTokenController,
  mintPublicWidgetTokenController,
} from "./widget.controller";

const publicRouter = Router();
const privateRouter = Router();

publicRouter.get("/bots/:botId/widget", getWidgetConfigController);
publicRouter.post("/bots/:botId/widget-token", mintPublicWidgetTokenController);

// Scope auth middleware to this route only — never apply resolveOrg to all /api/v1/*
privateRouter.post(
  "/bots/:botId/widget-token",
  authenticate,
  resolveOrg,
  mintWidgetTokenController
);

export const widgetPublicRoutes = publicRouter;
export const widgetPrivateRoutes = privateRouter;
