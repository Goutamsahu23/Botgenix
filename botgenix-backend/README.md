# Botgenix Backend

Backend API for **Botgenix** — a multi-tenant platform to create AI chatbots, upload knowledge-base documents (PDFs), and answer user questions using retrieval-augmented generation (RAG).

Built with **Express**, **PostgreSQL**, **Prisma**, **Redis/BullMQ**, **Meilisearch**, **AWS S3**, and **Groq**.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Running the project](#running-the-project)
- [Project structure](#project-structure)
- [API overview](#api-overview)
- [Authentication](#authentication)
- [Document upload flow](#document-upload-flow)
- [Chat flow](#chat-flow)
- [Testing with Postman](#testing-with-postman)
- [Available scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)

---

## Features

- User registration and login (JWT in httpOnly cookie)
- Organizations and role-based membership (`OWNER`, `ADMIN`, `MEMBER`)
- Bot management per organization
- API keys per bot (for public widget / chat access)
- PDF upload to S3 via presigned URLs
- Background document processing (text extraction, chunking, Meilisearch indexing)
- RAG chat with Groq LLM
- Persistent conversations with follow-up question memory

---

## Tech stack

| Layer | Technology |
|--------|------------|
| Runtime | Node.js, TypeScript |
| API | Express 5 |
| Database | PostgreSQL + Prisma |
| Queue | Redis + BullMQ |
| Search | Meilisearch |
| Storage | AWS S3 |
| AI | Groq (`llama-3.3-70b-versatile`) |
| Validation | Zod |
| Logging | Pino |

---

## Prerequisites

Install these before starting:

- [Node.js](https://nodejs.org/) 20+ (LTS recommended)
- [pnpm](https://pnpm.io/) 10+ (`npm install -g pnpm`)
- [PostgreSQL](https://www.postgresql.org/) 14+
- [Redis](https://redis.io/) 7+
- [Meilisearch](https://www.meilisearch.com/) 1.x
- AWS account with S3 bucket (for document uploads)
- [Groq API key](https://console.groq.com/)

**Optional:** [Docker](https://www.docker.com/) to run Postgres, Redis, and Meilisearch locally.

---

## Local setup

### 1. Clone and install dependencies

```bash
git clone <repository-url>
cd botgenix-backend
pnpm install
```

### 2. Start infrastructure (Docker)

If you don't have Postgres, Redis, or Meilisearch installed locally, run:

```bash
# PostgreSQL
docker run -d --name botgenix-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=botgenix \
  -p 5432:5432 \
  postgres:16

# Redis
docker run -d --name botgenix-redis \
  -p 6379:6379 \
  redis:7-alpine

# Meilisearch (master key must match MEILISEARCH_API_KEY in .env)
docker run -d --name botgenix-meili \
  -p 7700:7700 \
  getmeili/meilisearch:v1.12 \
  meilisearch --master-key="masterKey"
```

Meilisearch dashboard: http://localhost:7700

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your values (see [Environment variables](#environment-variables)).

Minimum required for local development:

```env
PORT=8000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/botgenix
JWT_SECRET=your-super-secret-jwt-key

MEILISEARCH_HOST=http://127.0.0.1:7700
MEILISEARCH_API_KEY=masterKey

AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_BUCKET_NAME=your-bucket-name

GROQ_API_KEY=your-groq-api-key
```

`REDIS_URL` is optional — defaults to `127.0.0.1:6379` if not set.

### 4. Run database migrations

```bash
pnpm exec prisma migrate dev
pnpm exec prisma generate
```

This applies migrations in `prisma/migrations/` and generates the Prisma client to `src/generated/prisma/`.

### 5. Start the API and worker

Use **two terminals**:

**Terminal 1 — API server**

```bash
pnpm dev
```

API runs at: http://localhost:8000

**Terminal 2 — document worker**

```bash
pnpm worker:dev
```

The worker processes PDF uploads (download from S3 → extract text → chunk → index in Meilisearch).

### 6. Verify

```bash
curl http://localhost:8000/health
```

Expected:

```json
{ "success": true, "message": "Botgenix API running" }
```

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | API port (default: `8000`) |
| `NODE_ENV` | No | `development` \| `production` \| `test` |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | No | Token expiry (default: `30m`) |
| `REDIS_URL` | No | Redis URL (default: `127.0.0.1:6379`) |
| `MEILISEARCH_HOST` | Yes* | Meilisearch URL (default: `http://127.0.0.1:7700`) |
| `MEILISEARCH_API_KEY` | Yes | Must match Meilisearch `--master-key` |
| `AWS_REGION` | Yes | S3 region |
| `AWS_ACCESS_KEY_ID` | Yes | AWS credentials |
| `AWS_SECRET_ACCESS_KEY` | Yes | AWS credentials |
| `AWS_BUCKET_NAME` | Yes | S3 bucket for PDF uploads |
| `GROQ_API_KEY` | Yes | Groq API key for chat responses |

\* Meilisearch host has a default; API key is required at startup.

Other variables in `.env.example` (`STRIPE_*`, `FIREBASE_*`, `OPENAI_API_KEY`) are reserved for future use.

---

## Running the project

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start API with hot reload |
| `pnpm worker:dev` | Start document worker with hot reload |
| `pnpm worker` | Start worker (no watch) |
| `pnpm build` | Generate Prisma client + compile TypeScript |
| `pnpm start` | Run compiled API (`dist/server.js`) |

### Production build

```bash
pnpm build
pnpm start
```

> **Note:** Development uses `tsx` with path aliases (`@/`). For production, ensure path resolution is handled if running compiled output directly.

### Prisma commands

```bash
# Apply migrations (development)
pnpm exec prisma migrate dev

# Apply migrations (production)
pnpm exec prisma migrate deploy

# Regenerate client after schema changes
pnpm exec prisma generate

# Open Prisma Studio
pnpm exec prisma studio
```

---

## Project structure

```
botgenix-backend/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # SQL migrations
├── src/
│   ├── app.ts                 # Express app + route mounting
│   ├── server.ts              # HTTP server entry
│   ├── worker.ts              # BullMQ worker entry
│   ├── config/                # DB, Redis, S3, Meilisearch, Groq
│   ├── middleware/            # Auth, org resolution, roles
│   ├── modules/
│   │   ├── auth/              # Register, login, logout
│   │   ├── organizations/     # Org CRUD, members
│   │   ├── bots/              # Bot CRUD
│   │   ├── api-keys/          # Bot API keys
│   │   ├── documents/         # Upload + confirm pipeline
│   │   └── chat/              # RAG chat + conversations
│   ├── jobs/
│   │   └── document-processing/  # PDF worker + queue
│   ├── services/
│   │   ├── ai/                # Groq + prompt building
│   │   ├── search/            # Meilisearch indexing/search
│   │   └── storage/           # S3 presigned URLs
│   ├── utils/                 # Helpers (chunking, hashing, etc.)
│   └── types/                 # Express type extensions
└── tests/
    ├── botgenix-api.postman_collection.json
    └── botgenix-api.postman_environment.json
```

---

## API overview

Base URL: `http://localhost:8000`

### Health

| Method | Route | Auth |
|--------|-------|------|
| GET | `/health` | None |
| GET | `/db-test` | None |

### Auth — `/api/v1/auth`

| Method | Route | Auth |
|--------|-------|------|
| POST | `/register` | None |
| POST | `/login` | None |
| POST | `/logout` | Cookie |
| GET | `/me` | Cookie |
| GET | `/org-context` | Cookie + `x-org-id` |
| GET | `/admin-only` | Cookie + `x-org-id` (OWNER/ADMIN) |

### Organizations — `/api/v1/organizations`

| Method | Route | Auth |
|--------|-------|------|
| POST | `/create-org` | Cookie |
| GET | `/current` | Cookie + `x-org-id` |
| PATCH | `/current` | Cookie + `x-org-id` |
| GET | `/members` | Cookie + `x-org-id` |

### Bots — `/api/v1/bots`

| Method | Route | Auth |
|--------|-------|------|
| POST | `/` | Cookie + `x-org-id` |
| GET | `/` | Cookie + `x-org-id` |
| GET | `/:id` | Cookie + `x-org-id` |
| PATCH | `/:id` | Cookie + `x-org-id` |
| DELETE | `/:id` | Cookie + `x-org-id` |

### API keys

| Method | Route | Auth |
|--------|-------|------|
| POST | `/api/v1/bots/:botId/api-keys` | Cookie + `x-org-id` |
| GET | `/api/v1/bots/:botId/api-keys` | Cookie + `x-org-id` |
| DELETE | `/api/v1/api-keys/:id` | Cookie + `x-org-id` |

### Documents — `/api/v1/documents`

| Method | Route | Auth |
|--------|-------|------|
| POST | `/generate-upload-url` | Cookie + `x-org-id` |
| POST | `/:id/confirm-upload` | Cookie + `x-org-id` |
| GET | `/bots/:botId` | Cookie + `x-org-id` |

### Chat — `/api/v1/chat`

| Method | Route | Auth |
|--------|-------|------|
| POST | `/session` | `x-api-key` |
| POST | `/message` | `x-api-key` |
| POST | `/message/stream` | `x-api-key` (SSE) |
| GET | `/history/:conversationId` | `x-api-key` |
| POST | `/feedback` | `x-api-key` |

### Analytics — `/api/v1/analytics` (OWNER/ADMIN)

| Method | Route | Query params |
|--------|-------|--------------|
| GET | `/overview` | `?days=30&botId=` |
| GET | `/top-queries` | `?days=30&limit=10&botId=` |
| GET | `/failed-queries` | `?days=30&limit=20&botId=` |
| GET | `/usage` | `?days=30&botId=` |

Requires cookie + `x-org-id`.

### Billing — `/api/v1/billing`

| Method | Route | Auth |
|--------|-------|------|
| GET | `/plans` | Public |
| GET | `/subscription` | Cookie + `x-org-id` |
| POST | `/checkout` | Cookie + `x-org-id` (OWNER/ADMIN) |
| POST | `/portal` | Cookie + `x-org-id` (OWNER/ADMIN) |
| POST | `/webhook` | Stripe signature (raw body) |

---

### Dashboard routes (admin panel)

1. **Register** or **Login** — sets httpOnly `token` cookie.
2. **Create organization** — user becomes `OWNER`.
3. For org-scoped routes, send header:

```http
x-org-id: <organizationId>
```

Postman stores the cookie automatically when using the same client.

### Public chat (widget)

Chat uses **API key auth only** — no cookie, no `x-org-id`:

```http
x-api-key: btgx_pk_xxxxxxxxxxxxxxxx
```

Create a key via `POST /api/v1/bots/:botId/api-keys`. The raw key is returned **once** in `data.rawKey`.

---

## Document upload flow

Documents are uploaded **directly to S3**, not through the API body.

```
1. POST /api/v1/documents/generate-upload-url
   → returns uploadUrl + document record (status: PENDING)

2. PUT <uploadUrl>
   → upload PDF binary to S3 (Postman/curl/client)

3. POST /api/v1/documents/:id/confirm-upload
   → enqueues BullMQ job

4. Worker (pnpm worker:dev)
   → downloads PDF → extracts text → chunks (~800 chars)
   → indexes chunks in Meilisearch (org_{organizationId} index)
   → updates document status to INDEXED
```

Check status:

```http
GET /api/v1/documents/bots/:botId
```

Ensure the worker is running before confirming upload.

---

## Chat flow

```
1. POST /api/v1/chat/session
   → returns conversationId

2. POST /api/v1/chat/message  (or /message/stream for SSE)
   → search Meilisearch + Groq + save messages
   → returns answer, messageId, tokens, retrievedChunks

3. GET /api/v1/chat/history/:conversationId
   → full conversation with messages, feedback, retrieved chunks

4. POST /api/v1/chat/feedback
   → thumbs up/down on an assistant message
```

### Create session

```json
POST /api/v1/chat/session
{
  "visitorId": "optional-visitor-id"
}
```

### Send message

```json
POST /api/v1/chat/message
{
  "question": "What is the hostel fee?",
  "conversationId": "<from session>"
}
```

**Response includes:**

- `answer` — assistant reply
- `messageId` — use for feedback
- `inputTokens` / `outputTokens` — for billing analytics
- `retrievedChunks` — Meilisearch chunks used for this answer

### Follow-up

```json
{
  "question": "What about security deposit?",
  "conversationId": "<same session id>"
}
```

### Streaming (SSE)

```http
POST /api/v1/chat/message/stream
```

Events (newline-delimited `data:` JSON):

- `{ "type": "start", "conversationId": "..." }`
- `{ "type": "token", "content": "..." }` (repeated)
- `{ "type": "done", "answer", "messageId", "inputTokens", "outputTokens", "retrievedChunks" }`

### Get history

```http
GET /api/v1/chat/history/:conversationId
```

### Feedback

```json
POST /api/v1/chat/feedback
{
  "messageId": "<assistant message id>",
  "rating": "THUMBS_UP",
  "comment": "Optional note"
}
```

Ratings: `THUMBS_UP` | `THUMBS_DOWN`

---

## Billing

### Default plans (seeded)

| Plan | Bots | Documents | Messages/mo | Storage |
|------|------|-----------|-------------|---------|
| Free | 1 | 5 | 100 | 50 MB |
| Pro | 5 | 50 | 5,000 | 5 GB |
| Business | 20 | 200 | 50,000 | 50 GB |

New organizations auto-get the **Free** plan.

### Stripe setup

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_PRO=price_...
STRIPE_PRICE_BUSINESS=price_...
APP_URL=http://localhost:8000
```

Link Stripe prices:

```bash
pnpm exec prisma db seed
```

Webhook (Stripe CLI local):

```bash
stripe listen --forward-to localhost:8000/api/v1/billing/webhook
```

### Checkout

```json
POST /api/v1/billing/checkout
{ "planId": "plan_pro" }
```

Returns `{ url }` — redirect user to Stripe Checkout.

### Customer portal

```json
POST /api/v1/billing/portal
```

Returns `{ url }` for managing subscription.

### Current usage + limits

```http
GET /api/v1/billing/subscription
```

Returns plan limits, current usage, and remaining quota.

### Limit enforcement (402)

| Action | Limit |
|--------|-------|
| Create bot | `maxBots` |
| Upload document | `maxDocuments` + `maxStorageBytes` |
| Chat message | `maxMessages` (per billing period) |

---

## Analytics

Dashboard analytics for org owners/admins. All endpoints support optional `botId` filter and `days` range (default 30, max 365).

### Overview

```http
GET /api/v1/analytics/overview?days=30&botId=<optional>
```

Returns: conversations, messages, tokens, documents, storage bytes, failed queries, feedback counts.

### Top queries

```http
GET /api/v1/analytics/top-queries?days=30&limit=10
```

Most frequently asked user questions.

### Failed queries

```http
GET /api/v1/analytics/failed-queries?days=30&limit=20
```

Questions where no knowledge-base context was found (`contextFound: false`).

### Usage charts

```http
GET /api/v1/analytics/usage?days=30
```

Returns daily time series for:

- `messages` — message count per day
- `tokens` — input/output/total tokens per day
- `storage` — bytes added + cumulative storage per day
- `failedQueries` — failed query count per day

### Usage tracking (automatic)

Tracked on each chat message and document upload:

| Metric | Source |
|--------|--------|
| Messages | `UsageDaily.messageCount` |
| Tokens | `Message.inputTokens` / `outputTokens` + daily rollup |
| Storage | `Document.fileSizeBytes` (send in generate-upload-url body) |
| Failed queries | When Meilisearch returns no chunks |

---

## Testing with Postman

Import both files from `tests/`:

- `botgenix-api.postman_collection.json`
- `botgenix-api.postman_environment.json`

Recommended order:

1. Auth → Register (or Login)
2. Organizations → Create Org
3. Bots → Create Bot
4. API Keys → Create API Key (save `rawApiKey`)
5. Documents → Generate Upload URL → PUT PDF to S3 → Confirm Upload
6. Wait for worker to index (status `INDEXED`)
7. Chat → Create Session → Send Message → Get History → Submit Feedback

Collection variables auto-save: `orgId`, `botId`, `rawApiKey`, `documentId`, `conversationId`.

---

## Available scripts

```bash
pnpm dev          # API with hot reload
pnpm worker:dev   # Worker with hot reload
pnpm worker       # Worker (single run)
pnpm build        # prisma generate + tsc
pnpm start        # Run compiled server
```

---

## Troubleshooting

### `Organization ID missing` on chat

Chat must **not** go through org middleware. Ensure `chat` routes are mounted correctly in `app.ts` and chat requests only send `x-api-key`, not `x-org-id`.

### Meilisearch `invalid_api_key`

`MEILISEARCH_API_KEY` in `.env` must match the key used when starting Meilisearch (`--master-key`). Restart Meilisearch if you change the key.

### Documents stuck at `PENDING` / `FAILED`

- Is the worker running? (`pnpm worker:dev`)
- Is Redis running?
- Are AWS credentials and bucket correct?
- Check worker terminal logs for errors.

### Chat returns generic "don't have enough information"

- Document must be `INDEXED` (worker finished successfully).
- Meilisearch index `org_{organizationId}` should contain chunks with matching `botId`.
- Re-upload and confirm if you changed chunking or indexing logic.

### `JWT_SECRET` / env errors on startup

Copy `.env.example` to `.env` and set at least `JWT_SECRET` and `DATABASE_URL`.

### Prisma migration issues

```bash
pnpm exec prisma migrate dev
pnpm exec prisma generate
```

If local DB is out of sync in development only:

```bash
pnpm exec prisma migrate reset
```

> **Warning:** `migrate reset` deletes all data.

---

## License

ISC
