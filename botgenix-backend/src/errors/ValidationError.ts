import { ZodError } from "zod";

import { AppError } from "./AppError";

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      details,
    });

    this.name = "ValidationError";
  }

  static fromZod(error: ZodError, message = "Please check your input and try again.") {
    return new ValidationError(message, {
      issues: error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      })),
    });
  }
}
