import {
  generateAIResponse,
  estimateInputTokens,
  estimateTokenCount,
  streamAIResponse,
} from "@/services/ai/groq.service";
import { buildChatMessages } from "@/services/ai/promptBuilder";
import { NotFoundError } from "@/errors";

import {
  createConversationRepo,
  findMessageByIdRepo,
  getConversationWithMessagesRepo,
  upsertMessageFeedbackRepo,
} from "./chat.repository";
import { NO_CONTEXT_ANSWER } from "./chat.constants";
import { persistTurn, prepareTurn } from "./chat.utils";
import type { StreamChatEvent } from "./chat.types";

export type { StreamChatEvent } from "./chat.types";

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
    throw new NotFoundError("conversation");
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
    throw new NotFoundError("message");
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
  const { retrievedChunks, context, shouldCallGroq, history } =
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
}
