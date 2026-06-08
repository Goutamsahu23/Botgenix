import { Request } from "express";
import { Prisma } from "@/generated/prisma/client";

import { toDateKey } from "@/utils/dateRange";

import { analyticsQuerySchema } from "./analytics.schema";
import type {
  AnalyticsFilter,
  UsageDailyAggregation,
} from "./analytics.types";

export const parseAnalyticsQuery = (req: Request) =>
  analyticsQuerySchema.parse({
    botId: req.query.botId,
    days: req.query.days,
    limit: req.query.limit,
  });

export const conversationFilter = ({
  organizationId,
  botId,
  from,
  to,
}: AnalyticsFilter & { from: Date; to: Date }): Prisma.ConversationWhereInput => ({
  organizationId,
  ...(botId ? { botId } : {}),
  createdAt: { gte: from, lte: to },
});

export const messageConversationFilter = ({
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
  const map = new Map<string, UsageDailyAggregation>();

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

export const buildChartSeries = (
  days: number,
  aggregated: Map<string, UsageDailyAggregation>
) => {
  const messages = [];
  const tokens = [];
  const storage = [];
  const failedQueries = [];
  let cumulativeStorage = 0;

  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - index);
    const key = toDateKey(date);
    const day = aggregated.get(key);

    messages.push({
      date: key,
      count: day?.messages ?? 0,
    });

    tokens.push({
      date: key,
      input: day?.inputTokens ?? 0,
      output: day?.outputTokens ?? 0,
      total: (day?.inputTokens ?? 0) + (day?.outputTokens ?? 0),
    });

    const bytesAdded = day?.storageBytes ?? 0;
    cumulativeStorage += bytesAdded;

    storage.push({
      date: key,
      bytesAdded,
      cumulativeBytes: cumulativeStorage,
    });

    failedQueries.push({
      date: key,
      count: day?.failedQueries ?? 0,
    });
  }

  return { messages, tokens, storage, failedQueries };
};
