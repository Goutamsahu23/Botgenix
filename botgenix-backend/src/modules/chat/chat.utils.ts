import { searchPublishedKnowledge } from "@/services/search/knowledge.service";
import { prisma } from "@/config/database";
import { recordMessageUsage } from "@/services/usage/usage.service";
import { assertCanSendMessage } from "@/services/limits/limit.service";
import { buildSearchQuery } from "@/utils/buildSearchQuery";
import { normalizeQuery } from "@/utils/normalizeQuery";
import { NotFoundError } from "@/errors";

import {
  createMessageTurnRepo,
  findConversationByIdRepo,
  getConversationMessagesRepo,
} from "./chat.repository";
import { NO_CONTEXT_ANSWER } from "./chat.constants";
import type { HistoryMessage, PreparedTurn, RetrievedChunk } from "./chat.types";
import type { KnowledgeHit } from "@/services/search/search.types";

export const isFailedAnswer = (content: string, contextFound: boolean) =>
  !contextFound || content === NO_CONTEXT_ANSWER;

export const searchWithFallback = async (
  organizationId: string,
  botId: string,
  question: string,
  history: HistoryMessage[]
) => {
  const primaryQuery = normalizeQuery(buildSearchQuery(question, history));

  if (primaryQuery.length > 0) {
    const hits = await searchPublishedKnowledge(organizationId, botId, primaryQuery, question);

    if (hits.length > 0) {
      return hits;
    }
  }

  const fallbackQuery = normalizeQuery(question);

  if (fallbackQuery.length === 0 || fallbackQuery === primaryQuery) {
    return [];
  }

  return searchPublishedKnowledge(
    organizationId,
    botId,
    fallbackQuery,
    primaryQuery ? undefined : question
  );
};

export const toRetrievedChunks = (hits: KnowledgeHit[]): RetrievedChunk[] =>
  hits.map((hit) => ({
    id: hit.id,
    documentId: hit.documentId,
    fileName: hit.fileName,
    chunkIndex: hit.chunkIndex,
    page: hit.page,
    content: hit.content,
  }));

export const loadConversationHistory = async (
  organizationId: string,
  botId: string,
  conversationId: string
) => {
  const conversation = await findConversationByIdRepo(
    organizationId,
    botId,
    conversationId
  );

  if (!conversation) {
    throw new NotFoundError("conversation");
  }

  const history = await getConversationMessagesRepo(conversationId);

  return { conversation, history };
};

export const prepareTurn = async (
  organizationId: string,
  botId: string,
  question: string,
  conversationId: string
): Promise<PreparedTurn> => {
  const { history } = await loadConversationHistory(
    organizationId,
    botId,
    conversationId
  );

  const indexedDocument = await prisma.document.findFirst({
    where: { organizationId, botId, status: "INDEXED" },
    select: { id: true },
  });
  const hits = indexedDocument
    ? await searchWithFallback(organizationId, botId, question, history)
    : [];

  const retrievedChunks = toRetrievedChunks(hits);
  const context = hits.map((hit) =>
    hit.page ? `[${hit.fileName}, page ${hit.page}]\n${hit.content}` : hit.content
  ).join("\n\n");
  const shouldCallGroq = Boolean(indexedDocument) && (hits.length > 0 || history.length > 0);

  return {
    history,
    hits,
    retrievedChunks,
    context,
    shouldCallGroq,
  };
};

export const persistTurn = async (
  organizationId: string,
  botId: string,
  conversationId: string,
  question: string,
  answer: string,
  retrievedChunks: RetrievedChunk[],
  inputTokens: number | null,
  outputTokens: number | null
) => {
  await assertCanSendMessage(organizationId);

  const contextFound = retrievedChunks.length > 0;

  const { assistantMessage } = await createMessageTurnRepo(
    conversationId,
    question,
    answer,
    {
      retrievedChunks,
      inputTokens,
      outputTokens,
      contextFound,
    }
  );

  await recordMessageUsage({
    organizationId,
    botId,
    inputTokens,
    outputTokens,
    failed: !contextFound,
  });

  return assistantMessage;
};
