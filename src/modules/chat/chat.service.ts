import { Message } from "@/generated/prisma/client";

import {
  generateAIResponse,
  estimateInputTokens,
  estimateTokenCount,
  streamAIResponse,
} from "@/services/ai/groq.service";
import { buildChatMessages } from "@/services/ai/promptBuilder";
import { KnowledgeHit, searchKnowledge } from "@/services/search/meilisearch.service";
import { recordMessageUsage } from "@/services/usage/usage.service";
import { assertCanSendMessage } from "@/services/limits/limit.service";
import { buildSearchQuery } from "@/utils/buildSearchQuery";
import { normalizeQuery } from "@/utils/normalizeQuery";

import {
  createConversationRepo,
  createMessageTurnRepo,
  findConversationByIdRepo,
  findMessageByIdRepo,
  getConversationMessagesRepo,
  getConversationWithMessagesRepo,
  upsertMessageFeedbackRepo,
} from "./chat.repository";
import { NO_CONTEXT_ANSWER } from "./chat.constants";
import { RetrievedChunk } from "./chat.types";

export class ConversationNotFoundError extends Error {
  statusCode = 404;

  constructor() {
    super("Conversation not found");
    this.name = "ConversationNotFoundError";
  }
}

export class MessageNotFoundError extends Error {
  statusCode = 404;

  constructor() {
    super("Message not found");
    this.name = "MessageNotFoundError";
  }
}

const searchWithFallback = async (
  organizationId: string,
  botId: string,
  question: string,
  history: { role: string; content: string }[]
) => {
  const primaryQuery = normalizeQuery(buildSearchQuery(question, history));

  if (primaryQuery.length > 0) {
    const hits = await searchKnowledge(organizationId, botId, primaryQuery);

    if (hits.length > 0) {
      return hits;
    }
  }

  const fallbackQuery = normalizeQuery(question);

  if (fallbackQuery.length === 0) {
    return [];
  }

  return searchKnowledge(organizationId, botId, fallbackQuery);
};

const toRetrievedChunks = (hits: KnowledgeHit[]): RetrievedChunk[] =>
  hits.map((hit) => ({
    id: hit.id,
    documentId: hit.documentId,
    fileName: hit.fileName,
    chunkIndex: hit.chunkIndex,
    content: hit.content,
  }));

const loadConversationHistory = async (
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
    throw new ConversationNotFoundError();
  }

  const history = await getConversationMessagesRepo(conversationId);

  return { conversation, history };
};

type PreparedTurn = {
  history: Message[];
  hits: KnowledgeHit[];
  retrievedChunks: RetrievedChunk[];
  context: string;
  shouldCallGroq: boolean;
};

const prepareTurn = async (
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

  const hits = await searchWithFallback(
    organizationId,
    botId,
    question,
    history
  );

  const retrievedChunks = toRetrievedChunks(hits);
  const context = hits.map((hit) => hit.content).join("\n\n");
  const shouldCallGroq = hits.length > 0 || history.length > 0;

  return {
    history,
    hits,
    retrievedChunks,
    context,
    shouldCallGroq,
  };
};

const persistTurn = async (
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

export const createSession = async (
  organizationId: string,
  botId: string,
  visitorId?: string
) => {
  return createConversationRepo({
    organizationId,
    botId,
    visitorId,
  });
};

export const getConversationHistory = async (
  organizationId: string,
  botId: string,
  conversationId: string
) => {
  const conversation = await getConversationWithMessagesRepo(
    organizationId,
    botId,
    conversationId
  );

  if (!conversation) {
    throw new ConversationNotFoundError();
  }

  return conversation;
};

export const submitMessageFeedback = async (
  organizationId: string,
  botId: string,
  messageId: string,
  rating: "THUMBS_UP" | "THUMBS_DOWN",
  comment?: string
) => {
  const message = await findMessageByIdRepo(
    organizationId,
    botId,
    messageId
  );

  if (!message) {
    throw new MessageNotFoundError();
  }

  const feedback = await upsertMessageFeedbackRepo({
    messageId,
    rating,
    comment,
  });

  return {
    messageId,
    conversationId: message.conversationId,
    feedback,
  };
};

export const askQuestion = async (
  organizationId: string,
  botId: string,
  question: string,
  conversationId: string
) => {
  const { history, retrievedChunks, context, shouldCallGroq } =
    await prepareTurn(organizationId, botId, question, conversationId);

  let answer = NO_CONTEXT_ANSWER;
  let inputTokens: number | null = null;
  let outputTokens: number | null = null;

  if (shouldCallGroq) {
    const messages = buildChatMessages(context, history, question);
    const completion = await generateAIResponse(messages);

    answer = completion.content ?? NO_CONTEXT_ANSWER;
    inputTokens = completion.inputTokens;
    outputTokens = completion.outputTokens;
  }

  const assistantMessage = await persistTurn(
    organizationId,
    botId,
    conversationId,
    question,
    answer,
    retrievedChunks,
    inputTokens,
    outputTokens
  );

  const conversation = await getConversationWithMessagesRepo(
    organizationId,
    botId,
    conversationId
  );

  return {
    answer,
    conversationId,
    messageId: assistantMessage.id,
    inputTokens,
    outputTokens,
    retrievedChunks,
    conversation,
  };
};

export type StreamChatEvent =
  | { type: "start"; conversationId: string }
  | { type: "token"; content: string }
  | {
      type: "done";
      answer: string;
      conversationId: string;
      messageId: string;
      inputTokens: number | null;
      outputTokens: number | null;
      retrievedChunks: RetrievedChunk[];
    }
  | { type: "error"; message: string };

export async function* askQuestionStream(
  organizationId: string,
  botId: string,
  question: string,
  conversationId: string
): AsyncGenerator<StreamChatEvent> {
  try {
    yield { type: "start", conversationId };

    const { history, retrievedChunks, context, shouldCallGroq } =
      await prepareTurn(organizationId, botId, question, conversationId);

    let answer = "";
    let inputTokens: number | null = null;
    let outputTokens: number | null = null;

    if (shouldCallGroq) {
      const messages = buildChatMessages(context, history, question);

      for await (const event of streamAIResponse(messages)) {
        answer += event.content;
        yield { type: "token", content: event.content };
      }

      if (!answer) {
        answer = NO_CONTEXT_ANSWER;
        yield { type: "token", content: answer };
      }

      inputTokens = estimateInputTokens(messages);
      outputTokens = estimateTokenCount(answer);
    } else {
      answer = NO_CONTEXT_ANSWER;
      yield { type: "token", content: answer };
    }

    const assistantMessage = await persistTurn(
      organizationId,
      botId,
      conversationId,
      question,
      answer,
      retrievedChunks,
      inputTokens,
      outputTokens
    );

    yield {
      type: "done",
      answer,
      conversationId,
      messageId: assistantMessage.id,
      inputTokens,
      outputTokens,
      retrievedChunks,
    };
  } catch (error: any) {
    yield {
      type: "error",
      message: error.message ?? "Something went wrong",
    };
  }
};
