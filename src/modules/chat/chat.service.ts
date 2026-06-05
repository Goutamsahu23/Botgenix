import { searchKnowledge } from "@/services/search/meilisearch.service";
import { buildChatMessages } from "@/services/ai/promptBuilder";
import { generateAIResponse } from "@/services/ai/groq.service";
import { buildSearchQuery } from "@/utils/buildSearchQuery";
import { normalizeQuery } from "@/utils/normalizeQuery";
import { Message } from "@/generated/prisma/client";

import {
  appendMessagesRepo,
  createConversationRepo,
  findConversationByIdRepo,
  getConversationMessagesRepo,
  getConversationWithMessagesRepo,
} from "./chat.repository";

const NO_CONTEXT_ANSWER =
  "I don't have enough information in my knowledge base to answer that question.";

export class ConversationNotFoundError extends Error {
  statusCode = 404;

  constructor() {
    super("Conversation not found");
    this.name = "ConversationNotFoundError";
  }
}

const searchWithFallback = async (
  organizationId: string,
  botId: string,
  question: string,
  history: { role: string; content: string }[]
) => {
  const primaryQuery = normalizeQuery(
    buildSearchQuery(question, history)
  );

  if (primaryQuery.length > 0) {
    const hits = await searchKnowledge(
      organizationId,
      botId,
      primaryQuery
    );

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

export const askQuestion = async (
  organizationId: string,
  botId: string,
  question: string,
  conversationId?: string,
  visitorId?: string
) => {
  let activeConversationId = conversationId;
  let history: Message[] = [];

  if (conversationId) {
    const existingConversation = await findConversationByIdRepo(
      organizationId,
      botId,
      conversationId
    );

    if (!existingConversation) {
      throw new ConversationNotFoundError();
    }

    history = await getConversationMessagesRepo(conversationId);
  }

  const hits = await searchWithFallback(
    organizationId,
    botId,
    question,
    history
  );

  const context = hits.map((hit) => hit.content).join("\n\n");

  let answer: string;

  if (hits.length === 0 && history.length === 0) {
    answer = NO_CONTEXT_ANSWER;
  } else {
    const messages = buildChatMessages(context, history, question);
    answer = (await generateAIResponse(messages)) ?? NO_CONTEXT_ANSWER;
  }

  if (!activeConversationId) {
    const conversation = await createConversationRepo({
      organizationId,
      botId,
      visitorId,
    });

    activeConversationId = conversation.id;
  }

  await appendMessagesRepo(activeConversationId, [
    { role: "USER", content: question },
    { role: "ASSISTANT", content: answer },
  ]);

  const conversation = await getConversationWithMessagesRepo(
    organizationId,
    botId,
    activeConversationId
  );

  return {
    answer,
    conversationId: activeConversationId,
    conversation,
  };
};
