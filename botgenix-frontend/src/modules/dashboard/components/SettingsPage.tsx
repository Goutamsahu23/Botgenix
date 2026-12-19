"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { organizationsApi } from "@/lib/api";
import { PreferencesSection } from "./sections/PreferencesSection";
import { ProPlanSection } from "./sections/ProPlanSection";
import { SettingsFooterSection } from "./sections/SettingsFooterSection";
import { SettingsHeaderSection } from "./sections/SettingsHeaderSection";
import { SettingsIntroSection } from "./sections/SettingsIntroSection";

export function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const { currentOrgId, loading: orgLoading, refresh } = useOrg();
  const [orgName, setOrgName] = useState("");
  const [originalName, setOriginalName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!currentOrgId) {
      queueMicrotask(() => setLoading(false));
      return;
    }
    let active = true;
    queueMicrotask(() => {
      if (active) setLoading(true);
    });
    organizationsApi
      .getCurrent(currentOrgId)
      .then((organization) => {
        if (!active) return;
        setOrgName(organization.name);
        setOriginalName(organization.name);
      })
      .catch((reason) => {
        if (active) setMessage(reason instanceof Error ? reason.message : "Unable to load organization.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentOrgId]);

  async function save() {
    if (!currentOrgId || !orgName.trim()) return;
    setSaving(true);
    setMessage("");
    try {
      const organization = await organizationsApi.updateCurrent(
        { name: orgName.trim() },
        currentOrgId,
      );
      setOrgName(organization.name);
      setOriginalName(organization.name);
      await refresh();
      setMessage("Organization saved.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <SettingsHeaderSection />

      <div className="workspace-page flex flex-1 flex-col gap-6 lg:gap-7">
        <SettingsIntroSection />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:gap-8">
          <section className="workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm lg:p-6">
            <p className="text-label-sm font-semibold tracking-wider text-primary-500 uppercase">
              Personal profile
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
                Full name
                <input className="input mt-2 font-normal normal-case tracking-normal" value={user?.name ?? ""} readOnly />
              </label>
              <label className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
                Email
                <input className="input mt-2 font-normal normal-case tracking-normal" value={user?.email ?? ""} readOnly />
              </label>
            </div>
            {(authLoading || orgLoading) && <BrandLoader label="Loading account…" size="small" inline />}
          </section>
          <ProPlanSection />
        </div>

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <section className="workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm lg:p-6">
            <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
              Organization
            </p>
            <label className="mt-5 block text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
              Organization name
              <input
                className="input mt-2 font-normal normal-case tracking-normal"
                value={orgName}
                onChange={(event) => setOrgName(event.target.value)}
                disabled={loading || !currentOrgId}
              />
            </label>
          </section>
          <PreferencesSection />
        </div>

        <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-surface/95 p-4 shadow-lg backdrop-blur">
          <p className={`text-body-sm ${message.includes("saved") ? "text-green-600" : "text-neutral-500"}`}>
            {message || (orgName !== originalName ? "You have unsaved changes." : "All changes saved.")}
          </p>
          <button
            type="button"
            className="btn btn-primary px-6 py-2.5"
            disabled={saving || loading || !orgName.trim() || orgName === originalName}
            onClick={() => void save()}
          >
            {saving ? <BrandLoader label="Saving…" size="small" inline /> : "Save changes"}
          </button>
        </div>
      </div>

      <SettingsFooterSection />
    </div>
  );
}
