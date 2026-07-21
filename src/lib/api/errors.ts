export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  readonly limitType?: string;

  constructor(options: {
    status: number;
    code: string;
    message: string;
    details?: unknown;
    limitType?: string;
  }) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
    this.limitType = options.limitType;
  }
}
