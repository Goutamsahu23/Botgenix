"use client";

import { useEffect, useState } from "react";
import { BrandLoader } from "@/components/BrandLoader";
import { useOrg } from "@/components/providers/OrgProvider";
import { listCallbacks, updateCallback } from "@/lib/api/callbacks";
import type { CallbackRequest, CallbackStatus } from "@/lib/api/callbacks";

const statuses = {
  PENDING: { label: "Pending", color: "bg-amber-500/15 text-amber-800 dark:text-amber-200" },
  CALLED: { label: "Called", color: "bg-indigo-500/15 text-indigo-800 dark:text-indigo-200" },
  CLOSED: { label: "Closed", color: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200" },
} as const;

export function CallbacksPage() {
  const { currentOrgId } = useOrg();
  const [filter, setFilter] = useState<CallbackStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<CallbackRequest[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!currentOrgId) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const result = await listCallbacks(currentOrgId, page, filter === "ALL" ? undefined : filter);
        if (!active) return;
        setItems(result.items);
        setHasMore(result.hasMore);
      } catch (cause) {
        if (!active) return;
        setItems([]);
        setHasMore(false);
        setError(cause instanceof Error ? cause.message : "Could not load callback requests.");
      } finally {
        if (active) setLoading(false);
      }
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [currentOrgId, filter, page, revision]);

  async function changeStatus(id: string, status: CallbackStatus) {
    if (!currentOrgId || saving) return;
    setSaving(id);
    setError("");
    try {
      const updated = await updateCallback(currentOrgId, id, status);
      setItems((previous) => previous.map((item) => item.id === id ? { ...item, ...updated } : item));
      if (filter !== "ALL") setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update the callback status.");
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="workspace-page flex flex-1 flex-col gap-6">
      <header className="workspace-heading flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-neutral-900">Callbacks</h1>
          <p className="mt-2 text-body-md text-neutral-500">Follow up with visitors who asked for help after an unanswered chat question.</p>
        </div>
        <label className="grid gap-1 text-sm font-medium text-neutral-600">
          Status
          <select className="input min-w-36" value={filter} onChange={(event) => {
            setPage(1);
            setFilter(event.target.value as CallbackStatus | "ALL");
          }}>
            <option value="ALL">All requests</option>
            {Object.entries(statuses).map(([status, { label }]) => <option key={status} value={status}>{label}</option>)}
          </select>
        </label>
      </header>
      {error ? <p className="rounded-xl border border-red-500/30 p-4 text-sm text-red-700 dark:text-red-300" role="alert">{error}</p> : null}
      {!currentOrgId ? <p className="text-neutral-500">Select an organization to view callbacks.</p> : loading ? (
        <BrandLoader label="Loading callbacks…" className="min-h-40 text-neutral-500" />
      ) : items.length === 0 && !error ? (
        <p className="workspace-panel rounded-2xl border bg-surface p-8 text-center text-neutral-500">No callback requests match this view.</p>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {items.map((item) => (
            <article key={item.id} className="workspace-panel min-w-0 rounded-2xl border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="break-words font-headline font-semibold text-neutral-900">{item.name || "Unnamed visitor"}</h2>
                  <p className="mt-1 text-sm text-neutral-500">{item.botName} · <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time></p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statuses[item.status].color}`}>{statuses[item.status].label}</span>
              </div>
              <dl className="mt-4 grid gap-2 break-all text-sm sm:grid-cols-2">
                <div><dt className="text-neutral-500">Phone</dt><dd><a className="text-primary-500 underline" href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}>{item.phone}</a></dd></div>
                <div><dt className="text-neutral-500">Email</dt><dd>{item.email ? <a className="text-primary-500 underline" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a> : "Not provided"}</dd></div>
              </dl>
              <div className="my-4 space-y-3 rounded-xl bg-neutral-50 p-3 text-sm leading-relaxed text-neutral-700">
                <div><h3 className="font-semibold">Issue</h3><p className="break-words">{item.issue}</p></div>
                <div><h3 className="font-semibold">Chat summary</h3><p className="whitespace-pre-line break-words">{item.summary}</p></div>
              </div>
              <label className="flex flex-wrap items-center gap-2 text-sm text-neutral-600">
                Update status
                <select className="input" value={item.status} disabled={saving !== null} onChange={(event) => void changeStatus(item.id, event.target.value as CallbackStatus)}>
                  {Object.entries(statuses).map(([status, { label }]) => <option key={status} value={status}>{label}</option>)}
                </select>
                {saving === item.id ? <BrandLoader label="Saving…" size="small" inline /> : null}
              </label>
            </article>
          ))}
        </div>
      )}
      {!loading && (page > 1 || hasMore) ? (
        <nav className="flex items-center justify-end gap-3" aria-label="Callback pages">
          <button type="button" className="btn btn-secondary px-3 py-2" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="text-sm text-neutral-500">Page {page}</span>
          <button type="button" className="btn btn-secondary px-3 py-2" disabled={!hasMore} onClick={() => setPage(page + 1)}>Next</button>
        </nav>
      ) : null}
    </div>
  );
}
