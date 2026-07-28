import { prisma } from "@/config/database";

export const createDocumentRepo =
  async (data: any) => {
    return prisma.document.create({
      data,
    });
  };

export const getDocumentsRepo = async (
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

export const findDocumentByIdRepo = async (
  organizationId: string,
  documentId: string
) => {
  return prisma.document.findFirst({
    where: {
      id: documentId,
      organizationId,
    },
  });
};

export const updateDocumentStatusRepo = async (
  documentId: string,
  status: "PENDING" | "PROCESSING" | "INDEXED" | "FAILED"
) => {
  return prisma.document.update({
    where: { id: documentId },
    data: { status },
  });
};

export const deleteDocumentRepo = async (
  organizationId: string,
  documentId: string
) => {
  const existing = await findDocumentByIdRepo(organizationId, documentId);
  if (!existing) return null;

  return prisma.document.delete({
    where: { id: documentId },
  });
};
