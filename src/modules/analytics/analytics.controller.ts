import { Request, Response } from "express";

import { sendErrorResponse } from "@/errors";

import {
  getAnalyticsOverview,
  getFailedQueries,
  getTopQueries,
  getUsageCharts,
} from "./analytics.service";
import { analyticsQuerySchema } from "./analytics.schema";

const parseQuery = (req: Request) =>
  analyticsQuerySchema.parse({
    botId: req.query.botId,
    days: req.query.days,
    limit: req.query.limit,
  });

export const getOverviewController = async (
  req: Request,
  res: Response
) => {
  try {
    const query = parseQuery(req);
    const data = await getAnalyticsOverview(req.ctx!.org.id, query);

    return res.json({ success: true, data });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const getTopQueriesController = async (
  req: Request,
  res: Response
) => {
  try {
    const query = parseQuery(req);
    const data = await getTopQueries(req.ctx!.org.id, query);

    return res.json({ success: true, data });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const getFailedQueriesController = async (
  req: Request,
  res: Response
) => {
  try {
    const query = parseQuery(req);
    const data = await getFailedQueries(req.ctx!.org.id, query);

    return res.json({ success: true, data });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

export const getUsageChartsController = async (
  req: Request,
  res: Response
) => {
  try {
    const query = parseQuery(req);
    const data = await getUsageCharts(req.ctx!.org.id, query);

    return res.json({ success: true, data });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};
