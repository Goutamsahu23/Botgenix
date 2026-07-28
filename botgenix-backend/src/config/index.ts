import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default("8000"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  JWT_SECRET: z.string().min(1),
  JWT_EXPIRES_IN: z.string().default("30d"),
  FRONTEND_URL: z.string().default("http://localhost:3000"),
  APP_URL: z.string().optional(),
  WIDGET_TOKEN_SECRET: z.string().optional(),
});

export const env = envSchema.parse(process.env);