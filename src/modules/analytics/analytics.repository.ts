import { MessageRole, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/config/database";
import { getDateRange, toDateKey } from "@/utils/dateRange";

type AnalyticsFilter = {
  organizationId: string;
  botId?: string;
  days: number;
};

const conversationFilter = ({
  organizationId,
  botId,
  from,
  to,
}: AnalyticsFilter & { from: Date; to: Date }): Prisma.ConversationWhereInput => ({
  organizationId,
  ...(botId ? { botId } : {}),
  createdAt: { gte: from, lte: to },
});

const messageConversationFilter = ({
  organizationId,
  botId,
  from,
  to,
}: AnalyticsFilter & { from: Date; to: Date }): Prisma.MessageWhereInput => ({
  conversation: conversationFilter({
    organizationId,
    botId,
    days: 0,
    from,
    to,
  }),
});

export const getOverviewStatsRepo = async (filter: AnalyticsFilter) => {
  const { from, to } = getDateRange(filter.days);

  const conversationWhere = conversationFilter({
    ...filter,
    from,
    to,
  });

  const messageWhere = messageConversationFilter({
    ...filter,
    from,
    to,
  });

  const documentWhere: Prisma.DocumentWhereInput = {
    organizationId: filter.organizationId,
    ...(filter.botId ? { botId: filter.botId } : {}),
    createdAt: { gte: from, lte: to },
  };

  const [
    conversations,
    userMessages,
    tokenTotals,
    documents,
    storageAggregate,
    failedQueries,
    feedbackTotals,
  ] = await Promise.all([
    prisma.conversation.count({ where: conversationWhere }),
    prisma.message.count({
      where: {
        ...messageWhere,
        role: MessageRole.USER,
      },
    }),
    prisma.message.aggregate({
      where: {
        ...messageWhere,
        role: MessageRole.ASSISTANT,
      },
      _sum: {
        inputTokens: true,
        outputTokens: true,
      },
    }),
    prisma.document.count({ where: documentWhere }),
    prisma.document.aggregate({
      where: documentWhere,
      _sum: { fileSizeBytes: true },
    }),
    prisma.message.count({
      where: {
        ...messageWhere,
        role: MessageRole.ASSISTANT,
        contextFound: false,
      },
    }),
    prisma.messageFeedback.groupBy({
      by: ["rating"],
      where: {
        message: messageWhere,
      },
      _count: { rating: true },
    }),
  ]);

  const thumbsUp =
    feedbackTotals.find((row) => row.rating === "THUMBS_UP")?._count.rating ??
    0;
  const thumbsDown =
    feedbackTotals.find((row) => row.rating === "THUMBS_DOWN")?._count
      .rating ?? 0;

  return {
    period: { from, to, days: filter.days },
    conversations,
    messages: userMessages,
    inputTokens: tokenTotals._sum.inputTokens ?? 0,
    outputTokens: tokenTotals._sum.outputTokens ?? 0,
    totalTokens:
      (tokenTotals._sum.inputTokens ?? 0) +
      (tokenTotals._sum.outputTokens ?? 0),
    documents,
    storageBytes: storageAggregate._sum.fileSizeBytes ?? 0,
    failedQueries,
    feedback: {
      thumbsUp,
      thumbsDown,
    },
  };
};

export const getUsageDailyRepo = async (filter: AnalyticsFilter) => {
  const { from, to } = getDateRange(filter.days);

  return prisma.usageDaily.findMany({
    where: {
      organizationId: filter.organizationId,
      ...(filter.botId ? { botId: filter.botId } : {}),
      date: { gte: from, lte: to },
    },
    orderBy: { date: "asc" },
  });
};

export const getTopQueriesRepo = async (
  filter: AnalyticsFilter & { limit: number }
) => {
  const { from, to } = getDateRange(filter.days);

  const messages = await prisma.message.findMany({
    where: {
      role: MessageRole.USER,
      conversation: conversationFilter({
        ...filter,
        from,
        to,
      }),
    },
    select: {
      content: true,
      createdAt: true,
      conversation: {
        select: { botId: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const counts = new Map<
    string,
    { query: string; count: number; lastAskedAt: Date; botId: string }
  >();

  for (const message of messages) {
    const normalized = message.content.trim().toLowerCase();

    if (!normalized) {
      continue;
    }

    const existing = counts.get(normalized);

    if (existing) {
      existing.count += 1;

      if (message.createdAt > existing.lastAskedAt) {
        existing.lastAskedAt = message.createdAt;
      }
    } else {
      counts.set(normalized, {
        query: message.content.trim(),
        count: 1,
        lastAskedAt: message.createdAt,
        botId: message.conversation.botId,
      });
    }
  }

  return [...counts.values()]
    .sort((left, right) => right.count - left.count)
    .slice(0, filter.limit);
};

export const getFailedQueriesRepo = async (
  filter: AnalyticsFilter & { limit: number }
) => {
  const { from, to } = getDateRange(filter.days);

  const failedAssistantMessages = await prisma.message.findMany({
    where: {
      role: MessageRole.ASSISTANT,
      contextFound: false,
      conversation: conversationFilter({
        ...filter,
        from,
        to,
      }),
    },
    include: {
      conversation: {
        select: {
          id: true,
          botId: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: filter.limit * 2,
  });

  const results = [];

  for (const assistantMessage of failedAssistantMessages) {
    const userMessage = await prisma.message.findFirst({
      where: {
        conversationId: assistantMessage.conversationId,
        role: MessageRole.USER,
        createdAt: { lte: assistantMessage.createdAt },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!userMessage) {
      continue;
    }

    results.push({
      query: userMessage.content,
      answer: assistantMessage.content,
      conversationId: assistantMessage.conversationId,
      botId: assistantMessage.conversation.botId,
      messageId: assistantMessage.id,
      askedAt: userMessage.createdAt,
    });

    if (results.length >= filter.limit) {
      break;
    }
  }

  return results;
};

export const aggregateUsageDailyByDate = (
  rows: {
    date: Date;
    messageCount: number;
    inputTokens: number;
    outputTokens: number;
    storageBytes: number;
    failedQueries: number;
  }[]
) => {
  const map = new Map<
    string,
    {
      messages: number;
      inputTokens: number;
      outputTokens: number;
      storageBytes: number;
      failedQueries: number;
    }
  >();

  for (const row of rows) {
    const key = toDateKey(row.date);
    const existing = map.get(key) ?? {
      messages: 0,
      inputTokens: 0,
      outputTokens: 0,
      storageBytes: 0,
      failedQueries: 0,
    };

    map.set(key, {
      messages: existing.messages + row.messageCount,
      inputTokens: existing.inputTokens + row.inputTokens,
      outputTokens: existing.outputTokens + row.outputTokens,
      storageBytes: existing.storageBytes + row.storageBytes,
      failedQueries: existing.failedQueries + row.failedQueries,
    });
  }

  return map;
};
