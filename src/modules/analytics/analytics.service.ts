import { toDateKey } from "@/utils/dateRange";

import {
  aggregateUsageDailyByDate,
  getFailedQueriesRepo,
  getOverviewStatsRepo,
  getTopQueriesRepo,
  getUsageDailyRepo,
} from "./analytics.repository";
import { AnalyticsQuery } from "./analytics.schema";

const buildChartSeries = (
  days: number,
  aggregated: Map<
    string,
    {
      messages: number;
      inputTokens: number;
      outputTokens: number;
      storageBytes: number;
      failedQueries: number;
    }
  >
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

export const getAnalyticsOverview = async (
  organizationId: string,
  query: AnalyticsQuery
) => {
  return getOverviewStatsRepo({
    organizationId,
    botId: query.botId,
    days: query.days,
  });
};

export const getTopQueries = async (
  organizationId: string,
  query: AnalyticsQuery
) => {
  const items = await getTopQueriesRepo({
    organizationId,
    botId: query.botId,
    days: query.days,
    limit: query.limit,
  });

  return {
    period: { days: query.days },
    items,
  };
};

export const getFailedQueries = async (
  organizationId: string,
  query: AnalyticsQuery
) => {
  const items = await getFailedQueriesRepo({
    organizationId,
    botId: query.botId,
    days: query.days,
    limit: query.limit,
  });

  return {
    period: { days: query.days },
    items,
  };
};

export const getUsageCharts = async (
  organizationId: string,
  query: AnalyticsQuery
) => {
  const rows = await getUsageDailyRepo({
    organizationId,
    botId: query.botId,
    days: query.days,
  });

  const aggregated = aggregateUsageDailyByDate(rows);
  const charts = buildChartSeries(query.days, aggregated);

  return {
    period: { days: query.days },
    ...charts,
  };
};
