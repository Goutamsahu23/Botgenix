# Botgenix

Multi-tenant platform for building AI support chatbots. Organizations upload PDF knowledge-base documents, Botgenix extracts and indexes them, and an embeddable widget answers visitor questions using retrieval-augmented generation (RAG).

This repository holds two applications:

| Directory | What it is | Dev URL |
|-----------|-----------|---------|
| [`botgenix-backend`](./botgenix-backend) | Express 5 REST API, BullMQ document worker, Prisma/PostgreSQL | http://localhost:8000 |
| [`botgenix-frontend`](./botgenix-frontend) | Next.js 16 dashboard, marketing site, and chat widget | http://localhost:3000 |

Each app has its own `package.json` and is installed separately — there is no pnpm workspace at the root.

---

## Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Core flows](#core-flows)
- [API surface](#api-surface)
- [Troubleshooting](#troubleshooting)

---

## Features

- Email/password auth with a JWT stored in an httpOnly cookie
- Organizations with role-based membership (`OWNER`, `ADMIN`, `MEMBER`)
- Multiple bots per organization, each with its own appearance and API keys
- PDF knowledge base: upload to Cloudinary, background text extraction, chunking, and Meilisearch indexing
- RAG chat over Groq, with streaming responses and conversation memory
- Embeddable widget authenticated by short-lived widget tokens or bot API keys
- Per-message feedback (thumbs up/down) and analytics on conversations, tokens, top queries, and failed queries
- Plan-based quotas (bots, documents, messages, storage) with Razorpay checkout

---

## Architecture

```
                       ┌──────────────────────────────┐
   Browser ──────────► │  botgenix-frontend (Next.js) │
   (dashboard/widget)  │  dashboard · widget · pricing│
                       └───────────────┬──────────────┘
                                       │ REST + SSE, cookie or x-api-key
                       ┌───────────────▼──────────────┐
                       │  botgenix-backend (Express)  │
                       │  auth · orgs · bots · docs   │
                       │  chat · analytics · billing  │
                       └──┬────────┬────────┬─────┬───┘
                          │        │        │     │
              PostgreSQL ─┘        │        │     └─ Groq (LLM answers)
              (Prisma)             │        │
                       Redis ──────┘        └────── Meilisearch
                     (BullMQ queue)                 (chunk search)
                          │
              ┌───────────▼────────────┐
              │  Document worker       │  Cloudinary download → PDF text
              │  (pnpm worker:dev)     │  → chunk → index → mark INDEXED
              └────────────────────────┘
```

The API and the worker are separate processes that share the same codebase, database, and Redis instance. Uploads are only searchable once the worker has finished indexing them.

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| API | Node.js, TypeScript, Express 5, Zod, Pino |
| Database | PostgreSQL with Prisma 7 |
| Queue | Redis with BullMQ |
| Search | Meilisearch (one index per organization: `org_{organizationId}`) |
| File storage | Cloudinary |
| AI | Groq (`qwen/qwen3.8-27b` by default) |
| Payments | Razorpay |

---

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- [pnpm](https://pnpm.io/) 10 or newer (`npm install -g pnpm`)
- [PostgreSQL](https://www.postgresql.org/) 14 or newer
- Redis 7 and Meilisearch 1.x — easiest via [Docker](https://www.docker.com/)
- A [Groq API key](https://console.groq.com/) and a [Cloudinary](https://cloudinary.com/) account
- Razorpay test keys, only if you want to exercise billing

---

## Quick start

### 1. Start Redis and Meilisearch

```bash
docker run -d --name botgenix-redis -p 6379:6379 redis:7-alpine

docker run -d --name botgenix-meili -p 7700:7700 \
  getmeili/meilisearch:v1.12 meilisearch --master-key="masterKey1"
```

The master key must match `MEILISEARCH_API_KEY` in the backend `.env`. If the containers already exist, start them with `docker start botgenix-redis botgenix-meili`.

### 2. Backend

```bash
cd botgenix-backend
pnpm install
cp .env.example .env       # then fill in the values
pnpm exec prisma migrate dev
pnpm exec prisma generate
pnpm db:seed               # creates the Free/Pro/Business plans
```

Run the API and the worker in two terminals:

```bash
pnpm dev          # terminal 1 — API on http://localhost:8000
pnpm worker:dev   # terminal 2 — document worker
```

Verify the API:

```bash
curl http://localhost:8000/health
# {"success":true,"message":"Botgenix API running"}
```

### 3. Frontend

```bash
cd botgenix-frontend
pnpm install
pnpm dev          # http://localhost:3000
```

Create `botgenix-frontend/.env` with:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. First run through the product

Sign up, create an organization (you become `OWNER`), create a bot, upload a PDF on the Knowledge Base page, wait for its status to reach `INDEXED`, then ask a question from the Customization page preview or the widget at `/widget/<botId>`.

---

## Environment variables

### Backend (`botgenix-backend/.env`)

| Variable | Required | Notes |
|----------|----------|-------|
| `PORT` | No | Defaults to `8000` |
| `NODE_ENV` | No | `development`, `production`, or `test` |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma |
| `JWT_SECRET` | Yes | Startup fails without it |
| `JWT_EXPIRES_IN` | No | Defaults to `30d` |
| `WIDGET_TOKEN_SECRET` | No | Signs short-lived widget tokens |
| `REDIS_URL` | No | Defaults to `redis://127.0.0.1:6379` |
| `MEILISEARCH_HOST` | No | Defaults to `http://127.0.0.1:7700` |
| `MEILISEARCH_API_KEY` | Yes | Startup fails without it; must match the Meilisearch master key |
| `FRONTEND_URL` | No | Comma-separated CORS allowlist; defaults to `http://localhost:3000` |
| `APP_URL` | No | Base URL used for billing redirects |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | For uploads | Missing values log a warning and disable document storage |
| `CLOUDINARY_FOLDER` | No | Defaults to `Botgenix` |
| `GROQ_API_KEY` | For chat | Required for answer generation |
| `GROQ_MODEL` | No | Defaults to `qwen/qwen3.8-27b`. Override with a chat model available to your Groq key. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | For billing | Missing values log a warning and disable billing |
| `LOG_LEVEL` | No | Defaults to `debug` in development, `info` otherwise |

### Frontend (`botgenix-frontend/.env`)

| Variable | Required | Notes |
|----------|----------|-------|
| `NEXT_PUBLIC_API_URL` | No | Backend base URL; defaults to `http://localhost:8000` |
| `NEXT_PUBLIC_APP_URL` | No | Used to build widget embed snippets; falls back to the current origin |

`.env` files are gitignored. Keep `.env.example` updated when you add a variable.

---

## Scripts

### Backend

| Command | Description |
|---------|-------------|
| `pnpm dev` | API with hot reload |
| `pnpm worker:dev` | Document worker with hot reload |
| `pnpm worker` | Document worker without watch |
| `pnpm build` | `prisma generate` then `tsc` |
| `pnpm start` | Run the compiled API from `dist/server.js` |
| `pnpm db:seed` | Upsert the default billing plans |

Useful Prisma commands: `pnpm exec prisma migrate dev`, `pnpm exec prisma migrate deploy`, `pnpm exec prisma studio`.

### Frontend

| Command | Description |
|---------|-------------|
| `pnpm dev` | Next.js dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |

---

## Core flows

### Qdrant pilot

Meilisearch remains the default. To try semantic retrieval, set these values in
`botgenix-backend/.env` for both the API and document worker:

```dotenv
RAG_SEARCH_PROVIDER=qdrant
QDRANT_URL=https://your-cluster-endpoint
QDRANT_API_KEY=your-qdrant-key
GROQ_API_KEY=your-groq-key
RAG_MIN_SCORE=0.35
```

Check that Cloud Inference is enabled in the Qdrant cluster's Inference tab.
From `botgenix-backend`, run `pnpm rag:provision`, then restart the API and
worker and upload a text-based PDF. Wait for `INDEXED` and ask about the PDF
in the embedded widget. Qdrant Cloud Inference uses its hosted MiniLM model to
create 384-dimensional embeddings for PDF passages and chat questions.
Groq generates replies. PostgreSQL controls document
ownership and publication, as well as user and workspace data.

Keep Meilisearch running during the pilot. New PDFs are written to both indexes
with Qdrant enabled. Chat tries Qdrant first and uses keyword search when there
are no eligible vector hits. Existing PDFs keep keyword search until they are
backfilled. To roll retrieval back, set `RAG_SEARCH_PROVIDER=meilisearch` on
the API and worker and restart them. A Qdrant or embedding outage while Qdrant
mode is enabled surfaces as a request or indexing error.

Documents already indexed by a previous embedding model need a fresh indexing
pass for semantic search in the MiniLM collection. The keyword index remains
available during that transition.

### Document ingestion

1. `POST /api/v1/documents/upload` takes the raw PDF body (25 MB maximum), checks the plan's document and storage quotas, stores the file in Cloudinary, creates a `Document` row with status `PENDING`, and enqueues a `document-processing` job.
2. The worker downloads the file, extracts text, splits it into chunks, and indexes them into the `org_{organizationId}` Meilisearch index.
3. The document moves to `PROCESSING`, then `INDEXED` — or to `FAILED` once the three retry attempts are exhausted.
4. `POST /api/v1/documents/:id/confirm-upload` re-queues a document that is still `PENDING` or has `FAILED`, which is how you retry without re-uploading.

The worker must be running for uploads to become searchable. The older presigned-URL endpoint (`generate-upload-url`) now returns an error and only exists so stale clients get a clear message.

### RAG chat

1. `POST /api/v1/chat/session` returns a `conversationId`.
2. `POST /api/v1/chat/message` (or `/message/stream` for server-sent events) searches Meilisearch for relevant chunks, builds a prompt scoped to the bot, calls Groq, and persists both messages with token counts.
3. `GET /api/v1/chat/history/:conversationId` returns the transcript; `POST /api/v1/chat/feedback` records a thumbs up or down.

Answers are constrained to the retrieved context, so a bot with no indexed documents will say it doesn't have enough information.

### Widget embedding

The Deploy page generates a snippet pointing at `/widget/<botId>` on the frontend. The widget fetches its public config from `GET /api/v1/public/bots/:botId/widget` and mints a scoped token via `POST /api/v1/public/bots/:botId/widget-token`, so no dashboard cookie is involved.

### Plans and quotas

`pnpm db:seed` creates three plans, and new organizations start on Free:

| Plan | Bots | Documents | Messages/month | Storage | Price |
|------|------|-----------|----------------|---------|-------|
| Free | 1 | 5 | 100 | 50 MB | $0 |
| Pro | 5 | 50 | 5,000 | 5 GB | $29/mo |
| Business | 20 | 200 | 50,000 | 50 GB | $99/mo |

Creating bots, uploading documents, and sending chat messages are checked against these limits.

---

## API surface

All routes are under `/api/v1`. Dashboard routes authenticate with the `token` cookie plus an `x-org-id` header; chat and widget routes use an API key or widget token instead.

| Group | Base path | Purpose |
|-------|-----------|---------|
| Auth | `/auth` | Register, login, logout, current user, org context |
| Organizations | `/organizations` | Create and update orgs, list members |
| Bots | `/bots` | Bot CRUD and per-bot API keys |
| Documents | `/documents` | Upload, re-queue, list, fetch, delete |
| Chat | `/chat` | Sessions, messages, streaming, history, feedback |
| Analytics | `/analytics` | Overview, top queries, failed queries, usage series |
| Billing | `/billing` | Plans, subscription, checkout, payment verification, portal |
| Widget | `/public/bots/:botId/...` | Public widget config and token minting |

See [`botgenix-backend/README.md`](./botgenix-backend/README.md) for per-endpoint detail, plus the Postman collection in `botgenix-backend/tests/`. Note that its storage and payments sections still describe S3 and Stripe; the code has since moved to Cloudinary and Razorpay, so treat this file as the current reference for those two areas.

---

## Troubleshooting

**`ECONNREFUSED 127.0.0.1:6379` repeating in the API or worker log** — Redis isn't running. Start it with `docker start botgenix-redis` (or the `docker run` command above) and restart the process.

**Meilisearch `invalid_api_key`, or the API exits on boot complaining about `MEILISEARCH_API_KEY`** — the key in `.env` must match the `--master-key` the container was started with. Changing one requires restarting the other.

**Documents stay `PENDING`** — the worker isn't running, or Redis is down. Start `pnpm worker:dev` and check its log.

**Documents end up `FAILED`** — usually bad Cloudinary credentials or a PDF with no extractable text (scanned images have none). The worker log records the reason.

**Chat replies "I don't have enough information"** — confirm the document reached `INDEXED` and that its `botId` matches the bot being queried.

**Frontend requests fail with CORS errors** — add the frontend origin to `FRONTEND_URL` in the backend `.env` (comma-separated for multiple origins).

**Prisma client or type errors after editing `schema.prisma`** — run `pnpm exec prisma generate`. In development only, `pnpm exec prisma migrate reset` rebuilds the database and deletes all data.

---

## License

ISC
