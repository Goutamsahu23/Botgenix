import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";

import { logger } from "@/utils/logger";
import { errorHandler } from "@/middleware/errorHandler";

import { prisma } from "@/config/database";


import authRoutes from "@/modules/auth/auth.routes";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());

app.use(cookieParser());

app.use(
  pinoHttp({
    logger,
  })
);

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Botgenix API running",
  });
});

app.get("/db-test", async (req, res) => {
    const users = await prisma.user.findMany();
  
    res.json({
      success: true,
      users,
    });
  });


app.use("/api/v1/auth", authRoutes);

app.use(errorHandler);

export default app;