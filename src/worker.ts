import "dotenv/config";

import documentWorker from "./jobs/document-processing/documentProcessing.worker";

console.log("Document worker running...");

const shutdown = async () => {
  console.log("Shutting down worker...");
  await documentWorker.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
