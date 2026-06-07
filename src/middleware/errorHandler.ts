import { Request, Response, NextFunction } from "express";

import { normalizeError, toErrorResponse } from "@/errors";

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const appError = normalizeError(err);

  if (!appError.isOperational) {
    console.error(appError);
  }

  return res.status(appError.statusCode).json(toErrorResponse(appError));
};
