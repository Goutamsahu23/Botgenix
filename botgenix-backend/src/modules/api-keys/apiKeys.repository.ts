import { prisma } from "@/config/database";

export const createApiKeyRepo = async (data: {
  organizationId: string;
  botId: string;
  name: string;
  keyHash: string;
  keyPrefix: string;
}) => {
  return prisma.apiKey.create({
    data,
  });
};

export const getBotApiKeysRepo = async (
  organizationId: string,
  botId: string
) => {
  return prisma.apiKey.findMany({
    where: {
      organizationId,
      botId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const deleteApiKeyRepo = async (
  organizationId: string,
  id: string
) => {
  const existing = await prisma.apiKey.findFirst({
    where: { id, organizationId },
  });
  if (!existing) return null;

  return prisma.apiKey.delete({
    where: { id },
  });
};

export const findApiKeyByHashRepo = async (keyHash: string) => {
  return prisma.apiKey.findUnique({
    where: {
      keyHash,
    },
    include: {
      bot: true,
      organization: true,
    },
  });
};
