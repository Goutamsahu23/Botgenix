"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useOrg } from "@/components/providers/OrgProvider";
import * as botsApi from "@/lib/api/bots";
import { ApiError } from "@/lib/api/errors";
import { BotIcon } from "@/lib/icons";
import { WidgetChat } from "@/modules/widget";
import { useSelectedBot } from "../hooks/useSelectedBot";

export function CustomizationPage() {
  const { currentOrgId } = useOrg();
  const { selectedBot, loading, refresh } = useSelectedBot();
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [themeColor, setThemeColor] = useState("#4361EE");
  const [description, setDescription] = useState("");
  const [allowedDomains, setAllowedDomains] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [previewKey, setPreviewKey] = useState(0);

  useEffect(() => {
    if (!selectedBot) return;
    queueMicrotask(() => {
      setWelcomeMessage(selectedBot.welcomeMessage ?? "");
      setThemeColor(selectedBot.themeColor ?? "#4361EE");
      setDescription(selectedBot.description ?? "");
      setAllowedDomains(selectedBot.allowedDomains.join(", "));
      setMessage(null);
    });
  }, [selectedBot]);

  async function save() {
    if (!selectedBot || !currentOrgId) return;
    setSaving(true);
    setMessage(null);
    try {
      await botsApi.update(
        selectedBot.id,
        {
          welcomeMessage: welcomeMessage.trim(),
          themeColor,
          description: description.trim(),
          allowedDomains: allowedDomains
            .split(",")
            .map((domain) => domain.trim())
            .filter(Boolean),
        },
        currentOrgId,
      );
      await refresh();
      setPreviewKey((value) => value + 1);
      setMessage("Customization saved.");
    } catch (cause) {
      setMessage(
        cause instanceof ApiError && cause.status === 402
          ? "This change is not available on your current plan."
          : cause instanceof Error
            ? cause.message
            : "Could not save customization.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <BrandLoader label="Loading bot…" className="min-h-[40vh] p-8 text-neutral-500" />;
  if (!selectedBot) {
    return (
      <div className="m-6 rounded-2xl border-2 border-dashed border-neutral-200 bg-surface p-10 text-center lg:m-8">
        <h1 className="font-headline text-headline-sm text-neutral-900">
          Create a bot first
        </h1>
        <p className="mt-2 text-neutral-500">
          Select or create a bot to customize it.
        </p>
        <Link
          href="/dashboard?create=1"
          className="btn btn-primary mt-5 inline-flex px-5 py-2.5"
        >
          Create bot
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="workspace-page flex flex-1 flex-col gap-6 lg:gap-7">
        <section className="workspace-heading flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-headline text-headline-sm text-neutral-900 lg:text-headline-md">
              Customize {selectedBot.name}
            </h1>
            <p className="mt-1 text-body-md text-neutral-500">
              Edit appearance and personality, then save to refresh the live
              widget preview.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            className="btn btn-primary px-5 py-2.5 disabled:opacity-50"
            onClick={() => void save()}
          >
            {saving ? <BrandLoader label="Saving…" size="small" inline /> : "Save changes"}
          </button>
        </section>
        {message ? (
          <p className="rounded-xl bg-primary-50 p-4 text-body-sm text-primary-700">
            {message}
          </p>
        ) : null}
        <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <section className="space-y-5 workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm lg:p-6">
            <h2 className="font-headline text-title-md text-neutral-900">
              Bot settings
            </h2>
            <label className="block text-body-sm font-medium text-neutral-700">
              Theme color
              <div className="mt-2 flex items-center gap-3">
                <input
                  type="color"
                  value={themeColor}
                  onChange={(event) => setThemeColor(event.target.value)}
                  className="h-11 w-16 cursor-pointer rounded-lg border border-neutral-200 bg-white p-1"
                />
                <input
                  className="input flex-1"
                  value={themeColor}
                  onChange={(event) => setThemeColor(event.target.value)}
                />
              </div>
            </label>
            <label className="block text-body-sm font-medium text-neutral-700">
              Description
              <textarea
                className="input mt-2 min-h-24 w-full resize-none"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <label className="block text-body-sm font-medium text-neutral-700">
              Welcome message
              <textarea
                className="input mt-2 min-h-28 w-full resize-none"
                value={welcomeMessage}
                onChange={(event) => setWelcomeMessage(event.target.value)}
              />
            </label>
            <label className="block text-body-sm font-medium text-neutral-700">
              Allowed domains
              <input
                className="input mt-2 w-full"
                placeholder="example.com, app.example.com"
                value={allowedDomains}
                onChange={(event) => setAllowedDomains(event.target.value)}
              />
              <span className="mt-1 block text-label-sm text-neutral-400">
                Separate domains with commas. Leave empty to allow all.
              </span>
            </label>
          </section>
          <aside className="flex flex-col gap-3">
            <p className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase">
              Instant preview
            </p>
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-surface shadow-sm">
              <div
                className="flex items-center gap-3 px-4 py-3 text-white"
                style={{ backgroundColor: themeColor }}
              >
                <div className="flex size-9 items-center justify-center rounded-full bg-white/20">
                  <BotIcon className="size-5" />
                </div>
                <div>
                  <p className="font-headline text-title-sm font-bold">
                    {selectedBot.name}
                  </p>
                  <p className="text-label-sm text-white/80">Draft theme</p>
                </div>
              </div>
              <div className="min-h-28 bg-neutral-50 p-4">
                <div className="flex gap-2">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-200">
                    <BotIcon className="size-3.5" />
                  </div>
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-neutral-200 px-3 py-2.5 text-body-sm text-neutral-800">
                    {welcomeMessage || "Hello! How can I help you today?"}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase">
              Live widget
            </p>
            <div className="h-[420px] overflow-hidden workspace-panel rounded-2xl border border-border bg-surface shadow-sm">
              <WidgetChat
                key={`${selectedBot.id}-${previewKey}`}
                botId={selectedBot.id}
                embedded
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
