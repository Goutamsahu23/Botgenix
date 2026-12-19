CREATE TABLE "ConversationRating" (
    "conversationId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ConversationRating_pkey" PRIMARY KEY ("conversationId"),
    CONSTRAINT "ConversationRating_score_range" CHECK ("score" BETWEEN 1 AND 5),
    CONSTRAINT "ConversationRating_conversationId_fkey"
        FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ConversationRating_createdAt_idx" ON "ConversationRating"("createdAt");
