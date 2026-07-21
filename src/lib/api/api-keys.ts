import { apiFetch } from "./client";

export type ApiKey = {
  id: string;
  organizationId: string;
  botId: string;
  name: string;
  keyPrefix: string;
  createdAt: string;
};

export type CreatedApiKey = {
  apiKey: ApiKey;
  rawKey: string;
};

export const list = (botId: string, orgId: string) =>
  apiFetch<ApiKey[]>(`/api/v1/bots/${encodeURIComponent(botId)}/api-keys`, {
    orgId,
  });

export const create = (
  botId: string,
  input: { name: string },
  orgId: string,
) =>
  apiFetch<CreatedApiKey>(
    `/api/v1/bots/${encodeURIComponent(botId)}/api-keys`,
    { method: "POST", body: input, orgId },
  );

export const remove = (id: string, orgId: string) =>
  apiFetch<void>(`/api/v1/api-keys/${encodeURIComponent(id)}`, {
    method: "DELETE",
    orgId,
  });
