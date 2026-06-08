import "dotenv/config";

import documentWorker from "./jobs/document-processing/documentProcessing.worker";
import { logger } from "@/utils/logger";

logger.info("Document worker started");

const shutdown = async (signal: string) => {
  logger.info({ signal }, "Shutting down document worker");
  await documentWorker.close();
  logger.info("Document worker stopped");
  process.exit(0);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
