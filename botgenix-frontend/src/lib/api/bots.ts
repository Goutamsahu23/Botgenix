import { apiFetch } from "./client";
import type { Bot } from "./types";

export type CreateBotInput = {
  name: string;
  description?: string;
  welcomeMessage?: string;
  themeColor?: string;
  allowedDomains?: string[];
};

export type UpdateBotInput = Partial<CreateBotInput>;

export const list = (orgId: string) =>
  apiFetch<Bot[]>("/api/v1/bots", { orgId });

export const get = (id: string, orgId: string) =>
  apiFetch<Bot>(`/api/v1/bots/${encodeURIComponent(id)}`, { orgId });

export const create = (input: CreateBotInput, orgId: string) =>
  apiFetch<Bot>("/api/v1/bots", {
    method: "POST",
    body: input,
    orgId,
  });

export const update = (
  id: string,
  input: UpdateBotInput,
  orgId: string,
) =>
  apiFetch<Bot>(`/api/v1/bots/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: input,
    orgId,
  });

export const remove = (id: string, orgId: string) =>
  apiFetch<void>(`/api/v1/bots/${encodeURIComponent(id)}`, {
    method: "DELETE",
    orgId,
  });

export const uploadLogo = (id: string, orgId: string, file: File) =>
  apiFetch<{ logoUrl: string }>(`/api/v1/bots/${encodeURIComponent(id)}/logo`, {
    method: "PUT", orgId, body: file,
  });

export const removeLogo = (id: string, orgId: string) =>
  apiFetch<{ logoUrl: null }>(`/api/v1/bots/${encodeURIComponent(id)}/logo`, {
    method: "DELETE", orgId,
  });
