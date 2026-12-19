"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { organizationsApi } from "@/lib/api";
import { createInvitation, listInvitations, revokeInvitation } from "@/lib/api/invitations";
import type { TeamInvitation } from "@/lib/api/invitations";
import type { OrgMembership, OrgRole } from "@/lib/api/types";
import { SettingsFooterSection } from "./sections/SettingsFooterSection";
import { SettingsHeaderSection } from "./sections/SettingsHeaderSection";

const invitationStatuses = {
  PENDING: ["Pending", "bg-amber-500/15 text-amber-800 dark:text-amber-200"],
  ACCEPTED: ["Accepted", "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"],
  EXPIRED: ["Expired", "bg-neutral-100 text-neutral-600"],
  REVOKED: ["Revoked", "bg-red-500/15 text-red-700 dark:text-red-300"],
} as const;

export function TeamPage() {
  const { user } = useAuth();
  const { currentOrgId, memberships, loading: orgLoading } = useOrg();
  const [members, setMembers] = useState<OrgMembership[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [inviteLink, setInviteLink] = useState<{ id: string; orgId: string; url: string; email: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"ADMIN" | "MEMBER">("MEMBER");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");

  const ownRole = useMemo(
    () => memberships.find((item) => item.organizationId === currentOrgId)?.role,
    [memberships, currentOrgId],
  );
  const canManage = ownRole === "OWNER" || ownRole === "ADMIN";

  const load = useCallback(async () => {
    if (!currentOrgId) return;
    setLoading(true);
    setError("");
    try {
      const [nextMembers, nextInvitations] = await Promise.all([
        organizationsApi.listMembers(currentOrgId),
        canManage ? listInvitations(currentOrgId) : Promise.resolve([]),
      ]);
      setMembers(nextMembers);
      setInvitations(nextInvitations);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load team.");
    } finally {
      setLoading(false);
    }
  }, [currentOrgId, canManage]);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  async function invite(event: FormEvent) {
    event.preventDefault();
    if (!currentOrgId || !email.trim()) return;
    setWorking("invite");
    setError("");
    try {
      const invite = await createInvitation(currentOrgId, { email: email.trim(), role });
      const url = new URL("/join", window.location.origin);
      url.hash = new URLSearchParams({ invite: invite.token }).toString();
      setInviteLink({ id: invite.id, orgId: currentOrgId, url: url.href, email: invite.email });
      setCopied(false);
      setEmail("");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create the invite link.");
    } finally {
      setWorking("");
    }
  }

  async function revoke(invite: TeamInvitation) {
    if (!currentOrgId || working) return;
    setWorking(invite.id);
    setError("");
    try {
      await revokeInvitation(currentOrgId, invite.id);
      setInvitations((previous) => previous.map((item) => item.id === invite.id ? { ...item, status: "REVOKED" } : item));
      setInviteLink((current) => current?.id === invite.id ? null : current);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to revoke the invite.");
    } finally {
      setWorking("");
    }
  }

  async function updateRole(member: OrgMembership, nextRole: OrgRole) {
    if (!currentOrgId) return;
    setWorking(member.id);
    setError("");
    try {
      const updated = await organizationsApi.updateMember(member.id, { role: nextRole }, currentOrgId);
      setMembers((current) => current.map((item) => item.id === member.id ? updated : item));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update role.");
    } finally {
      setWorking("");
    }
  }

  async function remove(member: OrgMembership) {
    if (!currentOrgId || !window.confirm(`Remove ${member.user?.email ?? "this member"}?`)) return;
    setWorking(member.id);
    setError("");
    try {
      await organizationsApi.removeMember(member.id, currentOrgId);
      setMembers((current) => current.filter((item) => item.id !== member.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to remove member.");
    } finally {
      setWorking("");
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <SettingsHeaderSection />
      <div className="workspace-page flex flex-1 flex-col gap-6 lg:gap-7">
        <div className="workspace-heading">
          <h1 className="font-headline text-headline-sm text-neutral-900">Team</h1>
          <p className="mt-1 text-body-md text-neutral-500">Manage access to this organization.</p>
        </div>
        {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-body-sm text-red-700">{error}</div>}

        {canManage && (
          <form onSubmit={invite} className="grid gap-3 workspace-panel rounded-2xl border border-neutral-100 bg-surface p-5 shadow-sm sm:grid-cols-[1fr_150px_auto] sm:items-end">
            <label className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
              Email
              <input type="email" required className="input mt-2 font-normal normal-case tracking-normal" placeholder="teammate@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
              Role
              <select className="input mt-2 font-normal normal-case tracking-normal" value={role} onChange={(event) => setRole(event.target.value as "ADMIN" | "MEMBER")}>
                <option value="MEMBER">Member</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
            <button className="btn btn-primary h-11 px-5" disabled={Boolean(working)}>{working === "invite" ? <BrandLoader label="Creating link…" size="small" inline /> : "Create invite link"}</button>
          </form>
        )}

        {canManage && inviteLink?.orgId === currentOrgId ? (
          <section className="workspace-panel grid gap-3 rounded-2xl border bg-surface p-5">
            <h2 className="font-headline font-semibold text-neutral-900">Invite link for {inviteLink.email}</h2>
            <p className="text-sm text-neutral-500">Copy and share this link with the invitee. The link expires in seven days and is shown here when created.</p>
            <div className="flex flex-wrap gap-2">
              <input className="input min-w-0 flex-1" aria-label="Invitation link" readOnly value={inviteLink.url} onFocus={(event) => event.currentTarget.select()} />
              <button type="button" className="btn btn-secondary px-4 py-2" onClick={async () => {
                try {
                  await navigator.clipboard.writeText(inviteLink.url);
                  setCopied(true);
                } catch {
                  setError("Select the invite link and copy it manually.");
                }
              }}>{copied ? "Copied" : "Copy link"}</button>
            </div>
          </section>
        ) : null}

        <section className="overflow-hidden workspace-panel rounded-2xl border border-neutral-100 bg-surface shadow-sm">
          {orgLoading || loading ? (
            <BrandLoader label="Loading team…" className="p-12 text-neutral-500" />
          ) : !currentOrgId ? (
            <State>Select an organization to view its team.</State>
          ) : members.length === 0 ? (
            <State>No members found.</State>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {members.map((member) => {
                const isSelf = member.userId === user?.id;
                const editable = canManage && member.role !== "OWNER" && !isSelf;
                return (
                  <li key={member.id} className="flex flex-wrap items-center gap-4 p-5">
                    <div className="flex size-10 items-center justify-center rounded-full bg-primary-50 font-semibold text-primary-600">
                      {(member.user?.name || member.user?.email || "?").slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body-md font-medium text-neutral-800">{member.user?.name ?? "Team member"} {isSelf && <span className="text-neutral-400">(you)</span>}</p>
                      <p className="truncate text-body-sm text-neutral-500">{member.user?.email ?? member.userId}</p>
                    </div>
                    {editable ? (
                      <>
                        <select className="input w-32" value={member.role} disabled={working === member.id} onChange={(event) => void updateRole(member, event.target.value as OrgRole)}>
                          <option value="MEMBER">Member</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                        <button className="text-body-sm font-medium text-red-600 hover:text-red-700" disabled={working === member.id} onClick={() => void remove(member)}>Remove</button>
                      </>
                    ) : (
                      <span className="rounded-full bg-neutral-100 px-3 py-1 text-label-sm font-semibold text-neutral-600">{member.role}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        {canManage && !loading ? (
          <section aria-labelledby="invitations-heading" className="workspace-panel rounded-2xl border bg-surface">
            <h2 id="invitations-heading" className="px-5 pt-5 font-headline font-semibold text-neutral-900">Invitations</h2>
            {invitations.length === 0 ? <p className="p-5 text-sm text-neutral-500">No invitations yet.</p> : (
              <ul className="divide-y divide-neutral-100">
                {invitations.map((invite) => {
                  const [label, color] = invitationStatuses[invite.status];
                  return (
                    <li key={invite.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="break-all text-sm font-medium text-neutral-900">{invite.email}</p>
                        <p className="mt-1 text-xs text-neutral-500">
                          {invite.role === "ADMIN" ? "Admin" : "Member"} · {invite.status === "EXPIRED" ? "Expired" : "Expires"} <time dateTime={invite.expiresAt}>{new Date(invite.expiresAt).toLocaleString()}</time>
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>{label}</span>
                      {invite.status === "PENDING" ? (
                        <button type="button" className="btn btn-secondary px-3 py-2 text-sm" disabled={Boolean(working)} onClick={() => void revoke(invite)}>Revoke</button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : null}
      </div>
      <SettingsFooterSection />
    </div>
  );
}

function State({ children }: { children: React.ReactNode }) {
  return <div className="p-12 text-center text-body-md text-neutral-500">{children}</div>;
}
