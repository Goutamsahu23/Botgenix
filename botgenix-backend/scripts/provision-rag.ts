import "dotenv/config";
import { provisionVectorCollection } from "../src/services/search/qdrant.service";

provisionVectorCollection().then(
  () => process.stdout.write("Qdrant collection is ready.\n"),
  (error: Error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
);
