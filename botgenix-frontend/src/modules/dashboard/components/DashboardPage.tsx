"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import * as analyticsApi from "@/lib/api/analytics";
import * as billingApi from "@/lib/api/billing";
import { ApiError } from "@/lib/api/errors";
import type { AnalyticsOverview, SubscriptionSummary } from "@/lib/api/types";
import { ArrowRightIcon, BarChartIcon, FileTextIcon, MessageSquareIcon, PlusIcon, SparkleIcon } from "@/lib/icons";
import { useSelectedBot } from "../hooks/useSelectedBot";

export function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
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
        searchParams.get("create") === "1",
      ),
    );
  }, [searchParams]);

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
    ["Conversations", overview?.conversations, MessageSquareIcon],
    ["Messages", overview?.messages ?? subscription?.usage.messages, BarChartIcon],
    ["Documents", overview?.documents ?? subscription?.usage.documents, FileTextIcon],
    ["Messages remaining", subscription?.remaining.messages, SparkleIcon],
  ] as const;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-7 p-4 sm:p-6 lg:p-8">
      <section className="relative isolate grid items-center gap-7 overflow-hidden rounded-3xl border border-indigo-200/70 bg-[linear-gradient(135deg,#fbfdff,#eef0ff_68%,#ece5ff)] p-6 sm:p-8 xl:grid-cols-[minmax(0,1fr)_minmax(240px,340px)] dark:border-indigo-400/20 dark:bg-[linear-gradient(135deg,#10172d,#171632_70%,#261946)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#818cf81c_1px,transparent_1px),linear-gradient(to_bottom,#818cf81c_1px,transparent_1px)] bg-size-[30px_30px] mask-[linear-gradient(to_left,black,transparent_70%)]" />
        <div className="relative max-w-xl">
          <p className="mb-3 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
            {user?.name ? `Welcome back, ${user.name}` : "Workspace overview"}
          </p>
          <h1 className="font-headline text-3xl leading-tight font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Your business <span className="bg-gradient-to-r from-[#4361ee] to-[#7942dc] bg-clip-text text-transparent dark:from-indigo-300 dark:to-violet-300">answers itself.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base dark:text-indigo-100/75">
            Turn your PDFs into helpful answers, test your chatbot, and launch it on your website.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary inline-flex items-center gap-2 px-4 py-2.5" onClick={() => setCreateOpen(true)}>
              <PlusIcon /> New chatbot
            </button>
          </div>
        </div>
        {selectedBot ? (
          <nav aria-label="Active chatbot actions" className="workspace-panel rounded-2xl border bg-surface p-4">
            <p className="text-xs font-medium text-neutral-500">Active chatbot</p>
            <p className="mt-1 truncate font-headline font-semibold text-neutral-900">{selectedBot.name}</p>
            <div className="mt-3 divide-y divide-neutral-200">
              {([
                ["Add knowledge", "/dashboard/knowledge-base", FileTextIcon],
                ["Test in preview", "/dashboard/customization", MessageSquareIcon],
                ["Deploy to website", "/dashboard/deploy", ArrowRightIcon],
              ] as const).map(([label, href, Icon]) => (
                <Link key={href} href={href} className="flex items-center gap-3 py-2.5 text-sm font-medium text-neutral-700 hover:text-primary-500">
                  <Icon className="size-4 shrink-0 text-primary-500" />
                  <span className="flex-1">{label}</span>
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              ))}
            </div>
          </nav>
        ) : null}
      </section>

      {error || botsError ? (
        <p className="rounded-xl bg-red-50 p-4 text-body-sm text-red-700">
          {error || botsError}
        </p>
      ) : null}

      <section aria-labelledby="usage-heading">
        <h2 id="usage-heading" className="mb-3 font-headline text-lg font-semibold text-neutral-900">Workspace usage</h2>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([label, value, Icon]) => (
          <article
            key={label}
            className="workspace-panel rounded-2xl border bg-surface p-5"
          >
            <span className="mb-3 grid size-9 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"><Icon /></span>
            <p className="text-sm font-medium text-neutral-500">
              {label}
            </p>
            <p className="mt-2 font-headline text-headline-sm text-neutral-900">
              {loading || error || value === undefined ? "—" : value.toLocaleString()}
            </p>
          </article>
        ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-headline text-lg font-semibold text-neutral-900">Your chatbots</h2>
        {botsLoading ? (
          <BrandLoader label="Loading bots…" size="small" inline />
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
                className="workspace-panel rounded-2xl border bg-surface p-5"
                data-selected={selectedBot?.id === bot.id}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-headline text-title-sm font-semibold text-neutral-900">
                      {bot.name}
                    </h3>
                    {selectedBot?.id === bot.id ? (
                      <span className="mt-2 inline-block rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">Selected bot</span>
                    ) : null}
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
                    Manage <ArrowRightIcon className="ml-1 inline size-4" />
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
                {creating ? <BrandLoader label="Creating…" size="small" inline /> : "Create bot"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
