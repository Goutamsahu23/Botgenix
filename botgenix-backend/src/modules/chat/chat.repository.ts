import {
  FeedbackRating,
  MessageRole,
  Prisma,
} from "@/generated/prisma/client";
import { prisma } from "@/config/database";
import { RetrievedChunk } from "./chat.types";

export const findConversationByIdRepo = async (
  organizationId: string,
  botId: string,
  conversationId: string
) => {
  return prisma.conversation.findFirst({
    where: {
      id: conversationId,
      organizationId,
      botId,
    },
  });
};

export const getConversationMessagesRepo = async (
  conversationId: string
) => {
  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  });
};

export const createConversationRepo = async (data: {
  organizationId: string;
  botId: string;
  visitorId?: string;
}) => {
  return prisma.conversation.create({
    data,
  });
};

export const getConversationWithMessagesRepo = async (
  organizationId: string,
  botId: string,
  conversationId: string
) => {
  return prisma.conversation.findFirst({
    where: {
      id: conversationId,
      organizationId,
      botId,
    },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          feedback: true,
        },
      },
    },
  });
};

export const findMessageByIdRepo = async (
  organizationId: string,
  botId: string,
  messageId: string
) => {
  return prisma.message.findFirst({
    where: {
      id: messageId,
      role: "ASSISTANT",
      conversation: {
        organizationId,
        botId,
      },
    },
    include: {
      feedback: true,
      conversation: true,
    },
  });
};

export const createMessageTurnRepo = async (
  conversationId: string,
  userContent: string,
  assistantContent: string,
  assistantMeta: {
    retrievedChunks: RetrievedChunk[];
    inputTokens: number | null;
    outputTokens: number | null;
    contextFound: boolean;
  }
) => {
  return prisma.$transaction(async (tx) => {
    const userMessage = await tx.message.create({
      data: {
        conversationId,
        role: MessageRole.USER,
        content: userContent,
      },
    });

    const assistantMessage = await tx.message.create({
      data: {
        conversationId,
        role: MessageRole.ASSISTANT,
        content: assistantContent,
        retrievedChunks:
          assistantMeta.retrievedChunks.length > 0
            ? (assistantMeta.retrievedChunks as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        inputTokens: assistantMeta.inputTokens,
        outputTokens: assistantMeta.outputTokens,
        contextFound: assistantMeta.contextFound,
      },
    });

    return { userMessage, assistantMessage };
  });
};

export const upsertMessageFeedbackRepo = async (data: {
  messageId: string;
  rating: FeedbackRating;
  comment?: string;
}) => {
  return prisma.messageFeedback.upsert({
    where: { messageId: data.messageId },
    create: {
      messageId: data.messageId,
      rating: data.rating,
      comment: data.comment,
    },
    update: {
      rating: data.rating,
      comment: data.comment,
    },
  });
};
