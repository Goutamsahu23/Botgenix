import { AppError } from "./AppError";

export class NotFoundError extends AppError {
  constructor(resource: string, message?: string) {
    super(message ?? `The requested ${resource} was not found.`, {
      statusCode: 404,
      code: "NOT_FOUND",
      details: { resource },
    });

    this.name = "NotFoundError";
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, {
      statusCode: 409,
      code: "CONFLICT",
      details,
    });

    this.name = "ConflictError";
  }
}

export class PlanLimitError extends AppError {
  readonly limitType: string;

  constructor(limitType: string, message: string) {
    super(message, {
      statusCode: 402,
      code: "PLAN_LIMIT_EXCEEDED",
      details: { limitType },
    });

    this.name = "PlanLimitError";
    this.limitType = limitType;
  }
}

export class BillingError extends AppError {
  constructor(message: string, statusCode = 400, code = "BILLING_ERROR") {
    super(message, {
      statusCode,
      code,
    });

    this.name = "BillingError";
  }
}
