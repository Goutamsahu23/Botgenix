import { z } from "zod";

import { analyticsQuerySchema } from "./analytics.schema";

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;

export type AnalyticsFilter = {
  organizationId: string;
  botId?: string;
  days: number;
};

export type UsageDailyAggregation = {
  messages: number;
  inputTokens: number;
  outputTokens: number;
  storageBytes: number;
  failedQueries: number;
};
