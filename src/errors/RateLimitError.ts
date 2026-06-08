import { AppError } from "./AppError";

export class RateLimitError extends AppError {
  constructor(message: string, retryAfterSeconds?: number) {
    super(message, {
      statusCode: 429,
      code: "RATE_LIMIT_EXCEEDED",
      details:
        retryAfterSeconds !== undefined
          ? { retryAfterSeconds }
          : undefined,
    });

    this.name = "RateLimitError";
  }
}
