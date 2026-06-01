import dotenv from "dotenv";
import path from "path";
import { Meilisearch } from "meilisearch";

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

const host =
  process.env.MEILISEARCH_HOST ??
  process.env.MEILISEARCH_URL ??
  "http://127.0.0.1:7700";

const apiKey =
  process.env.MEILISEARCH_API_KEY ??
  process.env.MEILISEARCH_MASTER_KEY;

if (!apiKey) {
  throw new Error(
    "MEILISEARCH_API_KEY (or MEILISEARCH_MASTER_KEY) is not set in .env"
  );
}

export const meilisearch = new Meilisearch({
  host,
  apiKey,
});
