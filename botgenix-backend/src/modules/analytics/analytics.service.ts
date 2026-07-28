import {
  getFailedQueriesRepo,
  getOverviewStatsRepo,
  getTopQueriesRepo,
  getUsageDailyRepo,
} from "./analytics.repository";
import type { AnalyticsQuery } from "./analytics.types";
import {
  aggregateUsageDailyByDate,
  buildChartSeries,
} from "./analytics.utils";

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
