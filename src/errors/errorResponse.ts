import { Response } from "express";
import { ZodError } from "zod";

import { AppError, isAppError } from "./AppError";
import { AuthError } from "./AuthError";
import { ValidationError } from "./ValidationError";
import { logAppError } from "@/utils/logger";

export type ErrorResponseBody = {
  success: false;
  message: string;
  code: string;
  details?: unknown;
  limitType?: string;
};

export const normalizeError = (error: unknown): AppError => {
  if (isAppError(error)) {
    return error;
  }

  if (error instanceof ZodError) {
    return ValidationError.fromZod(error);
  }

  if (error instanceof Error && error.name === "JsonWebTokenError") {
    return new AuthError("INVALID_TOKEN");
  }

  if (error instanceof Error && error.name === "TokenExpiredError") {
    return new AuthError("INVALID_TOKEN", "Your session has expired. Please sign in again.");
  }

  if (error instanceof Error) {
    return new AppError(
      "Something went wrong on our side. Please try again later.",
      {
        statusCode: 500,
        code: "INTERNAL_ERROR",
        isOperational: false,
      }
    );
  }

  return new AppError("Something went wrong on our side. Please try again later.", {
    statusCode: 500,
    code: "INTERNAL_ERROR",
    isOperational: false,
  });
};

export const toErrorResponse = (error: AppError): ErrorResponseBody => {
  const body: ErrorResponseBody = {
    success: false,
    message: error.message,
    code: error.code,
  };

  if (error.details !== undefined) {
    body.details = error.details;
  }

  if (error.name === "PlanLimitError" && error.details && typeof error.details === "object") {
    const details = error.details as { limitType?: string };
    if (details.limitType) {
      body.limitType = details.limitType;
    }
  }

  return body;
};

export const sendErrorResponse = (res: Response, error: unknown) => {
  const appError = normalizeError(error);

  logAppError(appError);

  return res.status(appError.statusCode).json(toErrorResponse(appError));
};
