import { createHash } from "node:crypto";
import { z } from "zod";

import { SEARCH_RESULT_LIMIT } from "./search.constants";
import type { DocumentChunkRecord, KnowledgeHit } from "./search.types";

export const vectorSearchEnabled =
  z.enum(["meilisearch", "qdrant"]).default("meilisearch").parse(process.env.RAG_SEARCH_PROVIDER) === "qdrant";

const collection = "/collections/botgenix_pdf_minilm_v1";
const embeddingModel = "sentence-transformers/all-MiniLM-L6-v2";
const dimensions = 384;
const batchSize = 32;
const configSchema = z.object({
  QDRANT_URL: z.url().regex(/^https?:\/\//),
  QDRANT_API_KEY: z.string().min(1),
  RAG_MIN_SCORE: z.coerce.number().min(0).max(1).default(0.35),
});
const config = vectorSearchEnabled ? configSchema.parse(process.env) : undefined;

async function qdrant(path: string, method: string, body?: unknown) {
  const response = await fetch(
    `${config!.QDRANT_URL.replace(/\/+$/, "")}${collection}${path}`,
    {
      method,
      headers: { "api-key": config!.QDRANT_API_KEY, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
      redirect: "error",
    }
  );
  if (!response.ok) {
    throw new Error(`Qdrant ${method} ${path} failed (HTTP ${response.status})`);
  }
  return response.json();
}

const inferenceDocument = (text: string) => ({ text, model: embeddingModel });

const scope = (organizationId: string, botId: string) => [
  { key: "organizationId", match: { value: organizationId } },
  { key: "botId", match: { value: botId } },
];

function pointId(chunk: DocumentChunkRecord) {
  const hash = createHash("sha256").update(chunk.id).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-8${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

export async function indexVectorChunks(chunks: DocumentChunkRecord[]) {
  for (let offset = 0; offset < chunks.length; offset += batchSize) {
    const batch = chunks.slice(offset, offset + batchSize);
    await qdrant("/points?wait=true", "PUT", {
      points: batch.map((payload) => ({
        id: pointId(payload),
        vector: inferenceDocument(payload.content),
        payload,
      })),
    });
  }
}

export async function deleteVectorChunks(organizationId: string, botId: string, documentId: string) {
  await qdrant("/points/delete?wait=true", "POST", {
    filter: { must: [...scope(organizationId, botId), { key: "documentId", match: { value: documentId } }] },
  });
}

const resultSchema = z.object({
  result: z.object({
    points: z.array(z.object({
      payload: z.object({
        id: z.string(),
        documentId: z.string(),
        organizationId: z.string(),
        botId: z.string(),
        fileName: z.string(),
        content: z.string(),
        chunkIndex: z.number().int(),
        page: z.number().int().positive(),
      }),
    })),
  }),
});

export async function searchVectorChunks(organizationId: string, botId: string, query: string): Promise<KnowledgeHit[]> {
  const { result } = resultSchema.parse(await qdrant("/points/query", "POST", {
    query: inferenceDocument(query),
    filter: { must: scope(organizationId, botId) },
    limit: SEARCH_RESULT_LIMIT * 3,
    score_threshold: config!.RAG_MIN_SCORE,
    with_payload: true,
  }));
  return result.points.map(({ payload }) => payload).filter(
    (chunk) => chunk.organizationId === organizationId && chunk.botId === botId
  );
}

export async function provisionVectorCollection() {
  if (!config) throw new Error("Set RAG_SEARCH_PROVIDER=qdrant before provisioning");

  const { result } = await qdrant("/exists", "GET");
  if (!result.exists) {
    await qdrant("", "PUT", { vectors: { size: dimensions, distance: "Cosine" } });
  }
  for (const field_name of ["organizationId", "botId", "documentId"]) {
    await qdrant("/index?wait=true", "PUT", { field_name, field_schema: "keyword" });
  }
}
