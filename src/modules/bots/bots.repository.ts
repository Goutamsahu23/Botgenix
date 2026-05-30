import { prisma } from "@/config/database";

export const createBotRepo = async (
  organizationId: string,
  data: any
) => {
  return prisma.bot.create({
    data: {
      ...data,
      organizationId,
    },
  });
};

export const getBotsRepo = async (
  organizationId: string
) => {
  return prisma.bot.findMany({
    where: {
      organizationId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const getBotByIdRepo = async (
  organizationId: string,
  botId: string
) => {
  return prisma.bot.findFirst({
    where: {
      id: botId,
      organizationId,
    },
  });
};

export const updateBotRepo = async (
  organizationId: string,
  botId: string,
  data: any
) => {
  return prisma.bot.update({
    where: {
      id: botId,
      organizationId,
    },
    data,
  });
};

export const deleteBotRepo = async (
  organizationId: string,
  botId: string
) => {
  return prisma.bot.delete({
    where: {
      id: botId,
      organizationId,
    },
  });
};