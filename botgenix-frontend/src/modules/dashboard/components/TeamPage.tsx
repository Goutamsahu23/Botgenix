"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { organizationsApi } from "@/lib/api";
import { ApiError } from "@/lib/api/errors";
import type { OrgMembership, OrgRole } from "@/lib/api/types";
import { SettingsFooterSection } from "./sections/SettingsFooterSection";
import { SettingsHeaderSection } from "./sections/SettingsHeaderSection";

export function TeamPage() {
  const { user } = useAuth();
  const { currentOrgId, memberships, loading: orgLoading } = useOrg();
  const [members, setMembers] = useState<OrgMembership[]>([]);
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
      setMembers(await organizationsApi.listMembers(currentOrgId));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load team.");
    } finally {
      setLoading(false);
    }
  }, [currentOrgId]);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  async function invite(event: FormEvent) {
    event.preventDefault();
    if (!currentOrgId || !email.trim()) return;
    setWorking("invite");
    setError("");
    try {
      await organizationsApi.inviteMember({ email: email.trim(), role }, currentOrgId);
      setEmail("");
      await load();
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 404) {
        setError("That person does not have a Botgenix account yet. Ask them to sign up, then try again.");
      } else {
        setError(reason instanceof Error ? reason.message : "Unable to add member.");
      }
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
            <button className="btn btn-primary h-11 px-5" disabled={working === "invite"}>{working === "invite" ? "Adding…" : "Add member"}</button>
          </form>
        )}

        <section className="overflow-hidden workspace-panel rounded-2xl border border-neutral-100 bg-surface shadow-sm">
          {orgLoading || loading ? (
            <State>Loading team…</State>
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
      </div>
      <SettingsFooterSection />
    </div>
  );
}

function State({ children }: { children: React.ReactNode }) {
  return <div className="p-12 text-center text-body-md text-neutral-500">{children}</div>;
}
