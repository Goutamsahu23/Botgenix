"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useOrg } from "@/components/providers/OrgProvider";
import { analyticsApi } from "@/lib/api";
import type {
  AnalyticsUsage,
  FailedQuery,
  TopQuery,
} from "@/lib/api/analytics";
import type { AnalyticsOverview } from "@/lib/api/types";

const ranges = [7, 30, 90] as const;

function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value);
}

export function AnalyticsPage() {
  const { currentOrgId, loading: orgLoading } = useOrg();
  const [days, setDays] = useState<(typeof ranges)[number]>(30);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [topQueries, setTopQueries] = useState<TopQuery[]>([]);
  const [failedQueries, setFailedQueries] = useState<FailedQuery[]>([]);
  const [usage, setUsage] = useState<AnalyticsUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!currentOrgId) return;
    setLoading(true);
    setError("");
    try {
      const query = { days };
      const [nextOverview, top, failed, nextUsage] = await Promise.all([
        analyticsApi.overview(currentOrgId, query),
        analyticsApi.topQueries(currentOrgId, { ...query, limit: 8 }),
        analyticsApi.failedQueries(currentOrgId, { ...query, limit: 8 }),
        analyticsApi.usage(currentOrgId, query),
      ]);
      setOverview(nextOverview);
      setTopQueries(top.items);
      setFailedQueries(failed.items);
      setUsage(nextUsage);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  }, [currentOrgId, days]);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const maxMessages = useMemo(
    () => Math.max(1, ...(usage?.messages.map((item) => item.count) ?? [])),
    [usage],
  );

  if (orgLoading || (loading && !overview)) {
    return <BrandLoader label="Loading analytics…" className="min-h-[60vh]" />;
  }
  if (!currentOrgId) {
    return <PageState message="Choose an organization to view analytics." />;
  }

  const feedbackTotal =
    (overview?.feedback.thumbsUp ?? 0) + (overview?.feedback.thumbsDown ?? 0);
  const satisfaction = feedbackTotal
    ? Math.round(((overview?.feedback.thumbsUp ?? 0) / feedbackTotal) * 100)
    : 0;
  const experience = overview?.experience;

  return (
    <div className="workspace-page flex flex-1 flex-col gap-6 lg:gap-7">
      <header className="workspace-heading flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label-sm font-semibold tracking-wider text-primary-500 uppercase">
            Insights
          </p>
          <h1 className="mt-1 font-headline text-headline-sm text-neutral-900">
            Analytics
          </h1>
          <p className="mt-1 text-body-md text-neutral-500">
            Understand usage, feedback, and gaps in your knowledge base.
          </p>
        </div>
        <div className="flex rounded-xl border border-neutral-200 bg-surface p-1">
          {ranges.map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setDays(range)}
              className={`rounded-lg px-4 py-2 text-body-sm font-medium ${
                days === range
                  ? "bg-primary-500 text-white"
                  : "text-neutral-500 hover:bg-neutral-50"
              }`}
            >
              {range} days
            </button>
          ))}
        </div>
      </header>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-body-sm text-red-700">
          {error}{" "}
          <button className="font-semibold underline" onClick={() => void load()}>
            Try again
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Conversations" value={overview?.conversations ?? 0} />
        <Metric label="Messages" value={overview?.messages ?? 0} />
        <Metric label="Tokens used" value={overview?.totalTokens ?? 0} />
        <Metric label="Knowledge gaps" value={overview?.failedQueries ?? 0} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm lg:p-6">
          <h2 className="font-headline text-title-md text-neutral-900">Daily messages</h2>
          <p className="text-body-sm text-neutral-500">Message volume for the selected period</p>
          {usage?.messages.length ? (
            <div
              className="workspace-chart mt-6 flex h-56 items-stretch gap-1.5"
              aria-label="Daily message usage chart"
            >
              {usage.messages.map((item) => (
                <div
                  key={item.date}
                  className="group relative flex min-w-0 flex-1 flex-col justify-end"
                >
                  <span className="pointer-events-none absolute -top-5 left-1/2 z-10 hidden -translate-x-1/2 rounded bg-neutral-900 px-1.5 py-0.5 text-label-sm whitespace-nowrap text-neutral-50 group-hover:block">
                    {item.count}
                  </span>
                  <div
                    className="w-full rounded-t-sm bg-gradient-to-t from-[#4361ee] to-[#ad94ff] transition-opacity hover:opacity-75"
                    style={{
                      height: `${Math.max(4, (item.count / maxMessages) * 100)}%`,
                    }}
                    title={`${item.date}: ${item.count} messages`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <Empty message="No message activity in this period." />
          )}
        </section>

        <section className="workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm lg:p-6">
          <h2 className="font-headline text-title-md text-neutral-900">Feedback</h2>
          <p className="text-body-sm text-neutral-500">Direct response ratings</p>
          <div className="mt-7 text-center">
            <p className="font-headline text-headline-md text-primary-500">{satisfaction}%</p>
            <p className="text-body-sm text-neutral-500">positive feedback</p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-green-50 p-4 text-center">
              <p className="text-title-md font-semibold text-green-700">👍 {overview?.feedback.thumbsUp ?? 0}</p>
              <p className="text-label-sm text-green-700">Helpful</p>
            </div>
            <div className="rounded-xl bg-red-50 p-4 text-center">
              <p className="text-title-md font-semibold text-red-700">👎 {overview?.feedback.thumbsDown ?? 0}</p>
              <p className="text-label-sm text-red-700">Not helpful</p>
            </div>
          </div>
        </section>
      </div>

      <section className="workspace-panel rounded-2xl border border-border bg-surface p-5 lg:p-6">
        <h2 className="font-headline text-title-md text-neutral-900">Chat experience</h2>
        <p className="mt-1 text-body-sm text-neutral-500">Ratings submitted by visitors near the end of a chat.</p>
        {experience?.count && experience.average !== null ? (
          <div className="mt-5 grid gap-6 sm:grid-cols-[minmax(125px,1fr)_2fr]">
            <div className="rounded-xl bg-indigo-500/10 p-4">
              <p className="font-headline text-3xl font-semibold text-neutral-900">{experience.average.toFixed(1)} <span className="text-sm text-neutral-600">/ 5</span></p>
              <p className="mt-1 text-sm text-neutral-600">{formatNumber(experience.count)} {experience.count === 1 ? "rating" : "ratings"}</p>
            </div>
            <ul aria-label="Rating distribution" className="grid gap-2.5">
              {experience.distribution.map(({ score, count }) => (
                <li key={score} className="grid grid-cols-[4rem_1fr_auto] items-center gap-3 text-sm text-neutral-600">
                  <span>{score} {score === 1 ? "star" : "stars"}</span>
                  <div className="h-2 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
                    <div className="h-full rounded-full bg-indigo-500" style={{ width: `${count / experience.count * 100}%` }} />
                  </div>
                  <span className="min-w-6 text-right tabular-nums">{formatNumber(count)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <Empty message="No chat experience ratings in this period." />
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <QueryList title="Top queries" empty="No queries yet.">
          {topQueries.map((item) => (
            <li key={`${item.botId}-${item.query}`} className="flex items-center justify-between gap-4 py-3">
              <span className="truncate text-body-md text-neutral-700">{item.query}</span>
              <span className="rounded-full bg-primary-50 px-2.5 py-1 text-label-sm font-semibold text-primary-600">
                {item.count}
              </span>
            </li>
          ))}
        </QueryList>
        <QueryList title="Knowledge gaps" empty="No failed queries. Great work!">
          {failedQueries.map((item) => (
            <li key={item.messageId} className="py-3">
              <p className="text-body-md font-medium text-neutral-800">{item.query}</p>
              <p className="mt-1 line-clamp-2 text-body-sm text-neutral-500">{item.answer}</p>
            </li>
          ))}
        </QueryList>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <p className="text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">{label}</p>
      <p className="mt-2 font-headline text-headline-sm text-neutral-900">{formatNumber(value)}</p>
    </div>
  );
}

function QueryList({ title, empty, children }: { title: string; empty: string; children: React.ReactNode }) {
  const hasChildren = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <section className="workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm lg:p-6">
      <h2 className="font-headline text-title-md text-neutral-900">{title}</h2>
      {hasChildren ? <ul className="mt-3 divide-y divide-neutral-100">{children}</ul> : <Empty message={empty} />}
    </section>
  );
}

function Empty({ message }: { message: string }) {
  return <p className="mt-6 rounded-xl bg-neutral-50 p-6 text-center text-body-sm text-neutral-500">{message}</p>;
}

function PageState({ message }: { message: string }) {
  return <div className="flex min-h-[60vh] items-center justify-center p-8 text-body-md text-neutral-500">{message}</div>;
}
