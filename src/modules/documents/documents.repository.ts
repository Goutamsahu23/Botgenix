import { prisma } from "@/config/database";

export const createDocumentRepo =
  async (data: any) => {
    return prisma.document.create({
      data,
    });
  };

export const getDocumentsRepo =
  async (
    organizationId: string,
    botId: string
  ) => {
    return prisma.document.findMany({
      where: {
        organizationId,
        botId,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  };