import assert from "node:assert/strict";
import { test } from "node:test";

test("vector indexing is retry-safe and queries and deletes are scoped to the bot", async (t) => {
  process.env.RAG_SEARCH_PROVIDER = "qdrant";
  process.env.QDRANT_URL = "https://qdrant.example";
  process.env.QDRANT_API_KEY = "test-qdrant-key";

  const chunk = {
    id: "doc_chunk_0",
    organizationId: "org",
    botId: "bot",
    documentId: "doc",
    fileName: "Returns.pdf",
    page: 3,
    chunkIndex: 0,
    content: "Returns are accepted within 30 days.",
  };
  const model = "sentence-transformers/all-MiniLM-L6-v2";
  const question = "How long do I have to return it?";
  const writes: Array<{ id: string; vector: { text: string; model: string }; payload: typeof chunk }> = [];
  const filters: unknown[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, request: RequestInit) => {
    const body = JSON.parse(String(request.body));
    assert.ok(url.startsWith("https://qdrant.example/collections/botgenix_pdf_minilm_v1/"));
    if (url.endsWith("/points?wait=true")) {
      writes.push(...body.points);
      return Response.json({ result: { status: "completed" } });
    }
    filters.push(body.filter);
    if (url.endsWith("/points/query")) {
      assert.deepEqual(body.query, { text: question, model });
      return Response.json({ result: { points: [
        { payload: chunk },
        { payload: { ...chunk, botId: "another-bot" } },
      ] } });
    }
    assert.ok(url.endsWith("/points/delete?wait=true"));
    return Response.json({ result: { status: "completed" } });
  });

  const { indexVectorChunks, searchVectorChunks, deleteVectorChunks } =
    await import("../src/services/search/qdrant.service");
  await indexVectorChunks([chunk]);
  await indexVectorChunks([chunk]);
  assert.equal(writes.length, 2);
  assert.deepEqual(writes[0], writes[1]);
  assert.match(writes[0].id, /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
  assert.deepEqual(writes[0].payload, chunk);
  assert.deepEqual(writes[0].vector, { text: chunk.content, model });

  const hits = await searchVectorChunks("org", "bot", question);
  await deleteVectorChunks("org", "bot", "doc");
  assert.deepEqual(hits, [chunk]);
  const scope = [
    { key: "organizationId", match: { value: "org" } },
    { key: "botId", match: { value: "bot" } },
  ];
  assert.deepEqual(filters, [
    { must: scope },
    { must: [...scope, { key: "documentId", match: { value: "doc" } }] },
  ]);
});
