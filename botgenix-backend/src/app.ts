import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";

import { env } from "@/config";
import { logger } from "@/utils/logger";
import { errorHandler } from "@/middleware/errorHandler";
import { stripeWebhookController } from "@/modules/billing/billing.controller";

import authRoutes from "@/modules/auth/auth.routes";
import organizationRoutes from "@/modules/organizations/organizations.routes";
import botsRoutes from "@/modules/bots/bots.routes";
import apiKeysRoutes from "@/modules/api-keys/apiKeys.routes";
import documentsRoutes from "@/modules/documents/documents.routes";
import analyticsRoutes from "@/modules/analytics/analytics.routes";
import billingRoutes from "@/modules/billing/billing.routes";
import chatRoutes from "@/modules/chat/chat.routes";
import { invitationAdminRoutes, invitationJoinRoutes } from "@/modules/organizations/organizationInvites.routes";
import callbacksRoutes from "@/modules/callbacks/callbacks.routes";
import {
  widgetPrivateRoutes,
  widgetPublicRoutes,
} from "@/modules/widget/widget.routes";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());

const allowedOrigins = env.FRONTEND_URL.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (
        allowedOrigins.includes(origin) ||
        env.NODE_ENV === "development"
      ) {
        return callback(null, true);
      }

      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

app.post(
  "/api/v1/billing/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhookController
);

app.use(express.json());

app.use(cookieParser());

app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === "/health",
    },
    customLogLevel: (_req, res, err) => {
      if (err || res.statusCode >= 500) {
        return "error";
      }

      if (res.statusCode >= 400) {
        return "warn";
      }

      return "info";
    },
  })
);

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "Botgenix API running",
  });
});

app.use("/api/v1/public", widgetPublicRoutes);
app.use("/api/v1", widgetPrivateRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organizations/invites", invitationAdminRoutes);
app.use("/api/v1/organizations", organizationRoutes);
app.use("/api/v1/invites", invitationJoinRoutes);
app.use("/api/v1/bots", botsRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/v1/callbacks", callbacksRoutes);
app.use("/api/v1", apiKeysRoutes);
app.use("/api/v1/documents", documentsRoutes);
app.use("/api/v1/analytics", analyticsRoutes);
app.use("/api/v1/billing", billingRoutes);

app.use(errorHandler);

export default app;
