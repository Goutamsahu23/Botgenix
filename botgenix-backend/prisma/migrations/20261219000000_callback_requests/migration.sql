CREATE TYPE "CallbackStatus" AS ENUM ('PENDING', 'CALLED', 'CLOSED');

CREATE TABLE "CallbackRequest" (
    "id" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "phone" TEXT NOT NULL,
    "issue" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "status" "CallbackStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CallbackRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CallbackRequest_messageId_key" ON "CallbackRequest"("messageId");
CREATE INDEX "CallbackRequest_status_createdAt_idx" ON "CallbackRequest"("status", "createdAt");
ALTER TABLE "CallbackRequest" ADD CONSTRAINT "CallbackRequest_messageId_fkey"
    FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE;
