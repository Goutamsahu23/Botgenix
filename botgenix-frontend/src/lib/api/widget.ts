import { apiFetch } from "./client";

export type WidgetConfig = {
  botId: string;
  name: string;
  description: string | null;
  welcomeMessage: string;
  themeColor: string;
  logoUrl?: string | null;
  suggestedQuestions?: string[];
  organizationId: string;
};

export type WidgetToken = {
  token: string;
  expiresIn: string;
  botId: string;
};

export const getPublicConfig = (botId: string) =>
  apiFetch<WidgetConfig>(
    `/api/v1/public/bots/${encodeURIComponent(botId)}/widget`,
    { auth: false },
  );

export const mintPublicToken = (
  botId: string,
  input?: { origin?: string },
) =>
  apiFetch<WidgetToken>(
    `/api/v1/public/bots/${encodeURIComponent(botId)}/widget-token`,
    { method: "POST", body: input ?? {}, auth: false },
  );

export const mintPrivateToken = (botId: string, orgId: string) =>
  apiFetch<WidgetToken>(
    `/api/v1/bots/${encodeURIComponent(botId)}/widget-token`,
    { method: "POST", orgId },
  );
