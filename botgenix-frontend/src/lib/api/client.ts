import { ApiError } from "./errors";

export type ApiFetchOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  orgId?: string;
  headers?: HeadersInit;
  auth?: boolean;
};

type ErrorBody = {
  success?: false;
  message?: string;
  code?: string;
  details?: unknown;
  limitType?: string;
};

export const SESSION_EXPIRED_EVENT = "botgenix:session-expired";

export function notifySessionExpired() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
}

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(
    /\/+$/,
    "",
  );
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  const hasBody = options.body !== undefined;
  const file = options.body instanceof Blob ? options.body : null;

  if (hasBody && !headers.has("content-type")) {
    headers.set("content-type", file?.type || "application/json");
  }

  if (options.orgId) {
    headers.set("x-org-id", options.orgId);
  }

  const response = await fetch(
    `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`,
    {
      method: options.method ?? "GET",
      credentials: "include",
      cache: "no-store",
      headers,
      body: file ?? (hasBody ? JSON.stringify(options.body) : undefined),
    },
  );

  const body = (await response.json().catch(() => null)) as
    | (ErrorBody & { data?: T })
    | null;

  if (!response.ok) {
    if (response.status === 401 && options.auth !== false) {
      notifySessionExpired();
    }

    throw new ApiError({
      status: response.status,
      code: body?.code ?? "HTTP_ERROR",
      message: body?.message ?? response.statusText ?? "Request failed",
      details: body?.details,
      limitType: body?.limitType,
    });
  }

  if (body && Object.prototype.hasOwnProperty.call(body, "data")) {
    return body.data as T;
  }

  return body as T;
}
