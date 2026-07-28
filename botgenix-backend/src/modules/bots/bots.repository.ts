import { prisma } from "@/config/database";

export const createBotRepo = async (
  organizationId: string,
  data: {
    name: string;
    description?: string;
    welcomeMessage?: string;
    themeColor?: string;
    allowedDomains?: string[];
  }
) => {
  return prisma.bot.create({
    data: {
      name: data.name,
      description: data.description,
      welcomeMessage: data.welcomeMessage,
      themeColor: data.themeColor,
      allowedDomains: data.allowedDomains ?? [],
      organizationId,
    },
  });
};

export const getBotsRepo = async (organizationId: string) => {
  return prisma.bot.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
  });
};

export const getBotByIdRepo = async (
  organizationId: string,
  botId: string
) => {
  return prisma.bot.findFirst({
    where: { id: botId, organizationId },
  });
};

export const updateBotRepo = async (
  organizationId: string,
  botId: string,
  data: {
    name?: string;
    description?: string | null;
    welcomeMessage?: string | null;
    themeColor?: string | null;
    allowedDomains?: string[];
  }
) => {
  const existing = await getBotByIdRepo(organizationId, botId);
  if (!existing) return null;

  return prisma.bot.update({
    where: { id: botId },
    data,
  });
};

export const deleteBotRepo = async (
  organizationId: string,
  botId: string
) => {
  const existing = await getBotByIdRepo(organizationId, botId);
  if (!existing) return null;

  return prisma.bot.delete({
    where: { id: botId },
  });
};
