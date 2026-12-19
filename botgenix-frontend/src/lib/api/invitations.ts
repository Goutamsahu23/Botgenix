import { apiFetch } from "./client";

export type TeamInvitation = {
  id: string;
  email: string;
  role: "ADMIN" | "MEMBER";
  expiresAt: string;
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
};

export type InvitationPreview = {
  organizationName: string;
  email: string;
  role: TeamInvitation["role"];
  expiresAt: string;
  hasAccount: boolean;
};

const adminPath = "/api/v1/organizations/invites";

export const listInvitations = (orgId: string) =>
  apiFetch<TeamInvitation[]>(adminPath, { orgId });

export const createInvitation = (orgId: string, body: Pick<TeamInvitation, "email" | "role">) =>
  apiFetch<TeamInvitation & { token: string }>(adminPath, { orgId, method: "POST", body });

export const revokeInvitation = (orgId: string, id: string) =>
  apiFetch<{ id: string; status: "REVOKED" }>(`${adminPath}/${encodeURIComponent(id)}`, { orgId, method: "DELETE" });

export const previewInvitation = (token: string) =>
  apiFetch<InvitationPreview>("/api/v1/invites/preview", { method: "POST", body: { token }, auth: false });

export const acceptInvitation = (token: string) =>
  apiFetch<{ organizationId: string }>("/api/v1/invites/accept", { method: "POST", body: { token } });
