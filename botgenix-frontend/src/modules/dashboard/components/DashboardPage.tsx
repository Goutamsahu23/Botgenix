"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import * as analyticsApi from "@/lib/api/analytics";
import * as billingApi from "@/lib/api/billing";
import { ApiError } from "@/lib/api/errors";
import type { AnalyticsOverview, SubscriptionSummary } from "@/lib/api/types";
import { PlusIcon } from "@/lib/icons";
import { useSelectedBot } from "../hooks/useSelectedBot";

export function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { currentOrgId } = useOrg();
  const {
    bots,
    selectedBot,
    setSelectedBotId,
    createBot,
    loading: botsLoading,
    error: botsError,
  } = useSelectedBot();
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionSummary | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() =>
      setCreateOpen(
        new URLSearchParams(window.location.search).get("create") === "1",
      ),
    );
  }, []);

  useEffect(() => {
    if (!currentOrgId) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setLoading(true);
      setError(null);
      Promise.all([
        analyticsApi.overview(currentOrgId),
        billingApi.getSubscription(currentOrgId),
      ])
        .then(([nextOverview, nextSubscription]) => {
          if (!active) return;
          setOverview(nextOverview);
          setSubscription(nextSubscription);
        })
        .catch((cause) => {
          if (active) {
            setError(
              cause instanceof Error
                ? cause.message
                : "Could not load dashboard usage.",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });
    return () => {
      active = false;
    };
  }, [currentOrgId]);

  function closeCreate() {
    setCreateOpen(false);
    setCreateError(null);
    router.replace("/dashboard");
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      await createBot({ name: name.trim(), description: description.trim() });
      setName("");
      setDescription("");
      closeCreate();
    } catch (cause) {
      setCreateError(
        cause instanceof ApiError && cause.status === 402
          ? "Your plan has reached its bot limit. Upgrade your plan to create another bot."
          : cause instanceof Error
            ? cause.message
            : "Could not create the bot.",
      );
    } finally {
      setCreating(false);
    }
  }

  const stats = [
    ["Conversations", overview?.conversations ?? 0],
    ["Messages", overview?.messages ?? subscription?.usage.messages ?? 0],
    ["Documents", overview?.documents ?? subscription?.usage.documents ?? 0],
    ["Messages remaining", subscription?.remaining.messages ?? 0],
  ] as const;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:gap-8 lg:p-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
            Welcome back, {user?.name || "there"}!
          </h1>
          <p className="mt-1 text-body-md text-neutral-500">
            Your bots and current billing-period usage.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary flex items-center justify-center gap-2 px-4 py-2.5"
          onClick={() => setCreateOpen(true)}
        >
          <PlusIcon />
          New chatbot
        </button>
      </section>

      {error || botsError ? (
        <p className="rounded-xl bg-red-50 p-4 text-body-sm text-red-700">
          {error || botsError}
        </p>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value]) => (
          <article
            key={label}
            className="rounded-2xl border border-neutral-200/80 bg-surface p-5 shadow-sm"
          >
            <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
              {label}
            </p>
            <p className="mt-2 font-headline text-headline-sm text-neutral-900">
              {loading ? "—" : value.toLocaleString()}
            </p>
          </article>
        ))}
      </section>

      <section>
        <h2 className="mb-4 font-headline text-title-md text-neutral-900">
          Your bots
        </h2>
        {botsLoading ? (
          <p className="text-neutral-500">Loading bots…</p>
        ) : bots.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-neutral-200 bg-surface p-10 text-center">
            <h3 className="font-headline text-title-md text-neutral-900">
              Create your first bot
            </h3>
            <p className="mt-2 text-body-sm text-neutral-500">
              Add a bot, then upload PDFs to build its knowledge.
            </p>
            <button
              type="button"
              className="btn btn-primary mt-5 px-5 py-2.5"
              onClick={() => setCreateOpen(true)}
            >
              Create bot
            </button>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {bots.map((bot) => (
              <article
                key={bot.id}
                className={`rounded-2xl border bg-surface p-5 shadow-sm ${
                  selectedBot?.id === bot.id
                    ? "border-primary-400"
                    : "border-neutral-200"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-headline text-title-sm font-semibold text-neutral-900">
                      {bot.name}
                    </h3>
                    <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-label-sm font-semibold text-emerald-700">
                      Ready
                    </span>
                    <p className="mt-3 line-clamp-2 text-body-sm text-neutral-500">
                      {bot.description || "No description yet."}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary shrink-0 px-4 py-2 text-body-sm"
                    onClick={() => {
                      setSelectedBotId(bot.id);
                      router.push("/dashboard/knowledge-base");
                    }}
                  >
                    Manage
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {createOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-neutral-950/45 p-4">
          <form
            onSubmit={(event) => void handleCreate(event)}
            className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl"
          >
            <h2 className="font-headline text-title-md text-neutral-900">
              Create a chatbot
            </h2>
            <label className="mt-5 block text-body-sm font-medium text-neutral-700">
              Name
              <input
                className="input mt-2 w-full"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label className="mt-4 block text-body-sm font-medium text-neutral-700">
              Description
              <textarea
                className="input mt-2 min-h-24 w-full resize-none"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            {createError ? (
              <p className="mt-3 text-body-sm text-red-600">{createError}</p>
            ) : null}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" className="btn btn-secondary px-4 py-2" onClick={closeCreate}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating || !name.trim()}
                className="btn btn-primary px-4 py-2 disabled:opacity-50"
              >
                {creating ? "Creating…" : "Create bot"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
