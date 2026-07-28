import app from "./app";
import { env } from "@/config";
import { logger } from "@/utils/logger";

const server = app.listen(env.PORT, () => {
  logger.info(
    { port: env.PORT, env: env.NODE_ENV },
    "Botgenix API server started"
  );
});

const shutdown = (signal: string) => {
  logger.info({ signal }, "Shutting down API server");

  server.close(() => {
    logger.info("API server stopped");
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
