import { apiFetch } from "./client";
import type { AnalyticsOverview } from "./types";

export type AnalyticsQuery = {
  botId?: string;
  days?: number;
  limit?: number;
};

type PeriodResult<T> = { period: { days: number }; items: T[] };

export type TopQuery = {
  query: string;
  count: number;
  lastAskedAt: string;
  botId: string;
};

export type FailedQuery = {
  query: string;
  answer: string;
  conversationId: string;
  botId: string;
  messageId: string;
  askedAt: string;
};

export type AnalyticsUsage = {
  period: { days: number };
  messages: { date: string; count: number }[];
  tokens: { date: string; input: number; output: number; total: number }[];
  storage: {
    date: string;
    bytesAdded: number;
    cumulativeBytes: number;
  }[];
  failedQueries: { date: string; count: number }[];
};

function withQuery(path: string, query: AnalyticsQuery): string {
  const params = new URLSearchParams();
  if (query.botId) params.set("botId", query.botId);
  if (query.days !== undefined) params.set("days", String(query.days));
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

export const overview = (orgId: string, query: AnalyticsQuery = {}) =>
  apiFetch<AnalyticsOverview>(
    withQuery("/api/v1/analytics/overview", query),
    { orgId },
  );

export const topQueries = (orgId: string, query: AnalyticsQuery = {}) =>
  apiFetch<PeriodResult<TopQuery>>(
    withQuery("/api/v1/analytics/top-queries", query),
    { orgId },
  );

export const failedQueries = (orgId: string, query: AnalyticsQuery = {}) =>
  apiFetch<PeriodResult<FailedQuery>>(
    withQuery("/api/v1/analytics/failed-queries", query),
    { orgId },
  );

export const usage = (orgId: string, query: AnalyticsQuery = {}) =>
  apiFetch<AnalyticsUsage>(
    withQuery("/api/v1/analytics/usage", query),
    { orgId },
  );
