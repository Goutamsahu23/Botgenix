import { AppError } from "./AppError";

export type AuthErrorCode =
  | "UNAUTHORIZED"
  | "INVALID_TOKEN"
  | "INVALID_CREDENTIALS"
  | "API_KEY_MISSING"
  | "API_KEY_INVALID"
  | "ACCESS_DENIED"
  | "FORBIDDEN";

const defaultMessages: Record<AuthErrorCode, string> = {
  UNAUTHORIZED: "You must be signed in to access this resource.",
  INVALID_TOKEN: "Your session is invalid or has expired. Please sign in again.",
  INVALID_CREDENTIALS: "The email or password you entered is incorrect.",
  API_KEY_MISSING: "An API key is required. Send it in the x-api-key header.",
  API_KEY_INVALID: "The API key you provided is invalid.",
  ACCESS_DENIED: "You do not have access to this organization.",
  FORBIDDEN: "You do not have permission to perform this action.",
};

export class AuthError extends AppError {
  constructor(
    code: AuthErrorCode = "UNAUTHORIZED",
    message?: string,
    details?: unknown
  ) {
    super(message ?? defaultMessages[code], {
      statusCode: code === "FORBIDDEN" || code === "ACCESS_DENIED" ? 403 : 401,
      code,
      details,
    });

    this.name = "AuthError";
  }
}
