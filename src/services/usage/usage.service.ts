import { prisma } from "@/config/database";
import { startOfUtcDay } from "@/utils/dateRange";

type MessageUsageInput = {
  organizationId: string;
  botId: string;
  inputTokens?: number | null;
  outputTokens?: number | null;
  failed?: boolean;
};

type StorageUsageInput = {
  organizationId: string;
  botId: string;
  bytes: number;
};

const upsertUsageDaily = async (
  organizationId: string,
  botId: string,
  date: Date,
  increments: {
    messageCount?: number;
    inputTokens?: number;
    outputTokens?: number;
    storageBytes?: number;
    failedQueries?: number;
  }
) => {
  const day = startOfUtcDay(date);

  return prisma.usageDaily.upsert({
    where: {
      organizationId_botId_date: {
        organizationId,
        botId,
        date: day,
      },
    },
    create: {
      organizationId,
      botId,
      date: day,
      messageCount: increments.messageCount ?? 0,
      inputTokens: increments.inputTokens ?? 0,
      outputTokens: increments.outputTokens ?? 0,
      storageBytes: increments.storageBytes ?? 0,
      failedQueries: increments.failedQueries ?? 0,
    },
    update: {
      messageCount: { increment: increments.messageCount ?? 0 },
      inputTokens: { increment: increments.inputTokens ?? 0 },
      outputTokens: { increment: increments.outputTokens ?? 0 },
      storageBytes: { increment: increments.storageBytes ?? 0 },
      failedQueries: { increment: increments.failedQueries ?? 0 },
    },
  });
};

export const recordMessageUsage = async ({
  organizationId,
  botId,
  inputTokens,
  outputTokens,
  failed = false,
}: MessageUsageInput) => {
  return upsertUsageDaily(organizationId, botId, new Date(), {
    messageCount: 1,
    inputTokens: inputTokens ?? 0,
    outputTokens: outputTokens ?? 0,
    failedQueries: failed ? 1 : 0,
  });
};

export const recordStorageUsage = async ({
  organizationId,
  botId,
  bytes,
}: StorageUsageInput) => {
  if (bytes <= 0) {
    return null;
  }

  return upsertUsageDaily(organizationId, botId, new Date(), {
    storageBytes: bytes,
  });
};
