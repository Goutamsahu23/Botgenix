import { apiFetch } from "./client";
import type {
  Organization,
  OrgMembership,
  OrgRole,
} from "./types";

export const list = () =>
  apiFetch<OrgMembership[]>("/api/v1/organizations");

export const create = (input: { name: string }) =>
  apiFetch<Organization>("/api/v1/organizations/create-org", {
    method: "POST",
    body: input,
  });

export const getCurrent = (orgId: string) =>
  apiFetch<Organization>("/api/v1/organizations/current", { orgId });

export const updateCurrent = (
  input: { name?: string },
  orgId: string,
) =>
  apiFetch<Organization>("/api/v1/organizations/current", {
    method: "PATCH",
    body: input,
    orgId,
  });

export const listMembers = (orgId: string) =>
  apiFetch<OrgMembership[]>("/api/v1/organizations/members", { orgId });

export const inviteMember = (
  input: { email: string; role?: Exclude<OrgRole, "OWNER"> },
  orgId: string,
) =>
  apiFetch<OrgMembership>("/api/v1/organizations/members", {
    method: "POST",
    body: input,
    orgId,
  });

export const updateMember = (
  memberId: string,
  input: { role: OrgRole },
  orgId: string,
) =>
  apiFetch<OrgMembership>(
    `/api/v1/organizations/members/${encodeURIComponent(memberId)}`,
    { method: "PATCH", body: input, orgId },
  );

export const removeMember = (memberId: string, orgId: string) =>
  apiFetch<void>(
    `/api/v1/organizations/members/${encodeURIComponent(memberId)}`,
    { method: "DELETE", orgId },
  );
