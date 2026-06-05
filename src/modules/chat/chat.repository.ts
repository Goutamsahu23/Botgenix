import { MessageRole } from "@/generated/prisma/client";
import { prisma } from "@/config/database";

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

export const appendMessagesRepo = async (
  conversationId: string,
  messages: { role: MessageRole; content: string }[]
) => {
  await prisma.message.createMany({
    data: messages.map((message) => ({
      conversationId,
      role: message.role,
      content: message.content,
    })),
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
      },
    },
  });
};
