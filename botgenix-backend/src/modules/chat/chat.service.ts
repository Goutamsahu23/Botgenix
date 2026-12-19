import {
  generateAIResponse,
  estimateInputTokens,
  estimateTokenCount,
  streamAIResponse,
} from "@/services/ai/groq.service";
import { buildChatMessages } from "@/services/ai/promptBuilder";
import { NotFoundError } from "@/errors";
import { createModuleLogger } from "@/utils/logger";

import {
  createConversationRepo,
  findMessageByIdRepo,
  getConversationWithMessagesRepo,
  upsertMessageFeedbackRepo,
} from "./chat.repository";
import { NO_CONTEXT_ANSWER, offersCallback } from "./chat.constants";
import { persistTurn, prepareTurn } from "./chat.utils";
import type { StreamChatEvent } from "./chat.types";

export type { StreamChatEvent } from "./chat.types";

const log = createModuleLogger("chat");

export const createSession = async (
  organizationId: string,
  botId: string,
  visitorId?: string
) => {
  const conversation = await createConversationRepo({
    organizationId,
    botId,
    visitorId,
  });

  log.info(
    {
      organizationId,
      botId,
      conversationId: conversation.id,
      visitorId,
    },
    "Chat session created"
  );

  return conversation;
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

  log.info(
    {
      organizationId,
      botId,
      messageId,
      conversationId: message.conversationId,
      rating,
    },
    "Message feedback submitted"
  );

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

  log.info(
    {
      organizationId,
      botId,
      conversationId,
      messageId: assistantMessage.id,
      contextFound: retrievedChunks.length > 0,
      chunkCount: retrievedChunks.length,
      inputTokens,
      outputTokens,
    },
    "Chat message answered"
  );

  return {
    answer,
    conversationId,
    messageId: assistantMessage.id,
    inputTokens,
    outputTokens,
    retrievedChunks,
    conversation,
    callbackOffered: offersCallback(answer),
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

    log.info(
      {
        organizationId,
        botId,
        conversationId,
        messageId: assistantMessage.id,
        contextFound: retrievedChunks.length > 0,
        chunkCount: retrievedChunks.length,
        inputTokens,
        outputTokens,
        streaming: true,
      },
      "Chat stream completed"
    );

    yield {
      type: "done",
      answer,
      conversationId,
      messageId: assistantMessage.id,
      inputTokens,
      outputTokens,
      retrievedChunks,
      callbackOffered: offersCallback(answer),
    };
  } catch (error: any) {
    log.error(
      {
        err: error,
        organizationId,
        botId,
        conversationId,
        streaming: true,
      },
      "Chat stream failed"
    );

    yield {
      type: "error",
      message: error.message ?? "Something went wrong",
    };
  }
}
