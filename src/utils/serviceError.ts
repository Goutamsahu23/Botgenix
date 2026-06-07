export {
  AppError,
  AuthError,
  ValidationError,
  NotFoundError,
  ConflictError,
  PlanLimitError,
  BillingError,
  normalizeError,
  sendErrorResponse,
} from "@/errors";

// Backward-compatible alias used across controllers
export { sendErrorResponse as respondServiceError } from "@/errors";
