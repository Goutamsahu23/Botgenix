import { Request, Response, NextFunction } from "express";

import { normalizeError, toErrorResponse } from "@/errors";
import { logAppError } from "@/utils/logger";

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const appError = normalizeError(err);

  logAppError(appError, {
    reqLog: req.log,
    context: {
      method: req.method,
      path: req.originalUrl,
      userId: req.user?.id,
      organizationId: req.organization?.id ?? req.ctx?.org.id,
      botId: req.bot?.id,
    },
  });

  return res.status(appError.statusCode).json(toErrorResponse(appError));
};
