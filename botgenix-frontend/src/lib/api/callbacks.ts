import { apiFetch } from "./client";

export type CallbackStatus = "PENDING" | "CALLED" | "CLOSED";
export type CallbackRequest = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string;
  issue: string;
  summary: string;
  status: CallbackStatus;
  botName: string;
  createdAt: string;
};

export const listCallbacks = (orgId: string, page: number, status?: CallbackStatus) => {
  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  return apiFetch<{ items: CallbackRequest[]; hasMore: boolean }>(`/api/v1/callbacks?${query}`, { orgId });
};

export const updateCallback = (orgId: string, id: string, status: CallbackStatus) =>
  apiFetch<{ id: string; status: CallbackStatus }>(`/api/v1/callbacks/${encodeURIComponent(id)}`, {
    orgId,
    method: "PATCH",
    body: { status },
  });
