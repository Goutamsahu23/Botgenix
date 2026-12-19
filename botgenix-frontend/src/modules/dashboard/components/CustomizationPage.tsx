"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useOrg } from "@/components/providers/OrgProvider";
import * as botsApi from "@/lib/api/bots";
import { getSubscription } from "@/lib/api/billing";
import { ApiError } from "@/lib/api/errors";
import { LockIcon } from "@/lib/icons";
import { WidgetChat } from "@/modules/widget";
import { useSelectedBot } from "../hooks/useSelectedBot";

export function CustomizationPage() {
  const { currentOrgId } = useOrg();
  const { selectedBot, loading, refresh } = useSelectedBot();
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [themeColor, setThemeColor] = useState("#4361EE");
  const [description, setDescription] = useState("");
  const [access, setAccess] = useState<{ orgId: string; allowed: boolean; error?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [logoWorking, setLogoWorking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [previewKey, setPreviewKey] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [liveOpened, setLiveOpened] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const previewPanel = useRef<HTMLDivElement>(null);
  const upgradeDialog = useRef<HTMLDialogElement>(null);
  const canCustomize = access?.orgId === currentOrgId && access.allowed;
  const locked = !canCustomize && !access?.error;
  const botId = selectedBot?.id;
  const savedWelcome = selectedBot?.welcomeMessage ?? "";
  const savedColor = selectedBot?.themeColor ?? "#4361EE";
  const savedDescription = selectedBot?.description ?? "";
  const businessLogo = canCustomize ? selectedBot?.logoUrl : null;

  function showUpgrade() {
    upgradeDialog.current?.showModal();
  }

  function closePreview() {
    setPreviewOpen(false);
    launcher.current?.focus();
  }

  useEffect(() => {
    if (!botId) return;
    queueMicrotask(() => {
      setWelcomeMessage(savedWelcome);
      setThemeColor(savedColor);
      setDescription(savedDescription);
      setMessage(null);
    });
  }, [botId, savedWelcome, savedColor, savedDescription]);

  useEffect(() => {
    if (!currentOrgId) return;
    let active = true;
    getSubscription(currentOrgId)
      .then(({ limits }) => {
        if (active) setAccess({ orgId: currentOrgId, allowed: limits.canCustomizeBot });
      })
      .catch(() => {
        if (active) setAccess({ orgId: currentOrgId, allowed: false, error: "Could not check your plan. Reload this page to try again." });
      });
    return () => { active = false; };
  }, [currentOrgId]);

  async function save() {
    if (!selectedBot || !currentOrgId || access?.orgId !== currentOrgId || !access.allowed) return;
    setSaving(true);
    setMessage(null);
    try {
      await botsApi.update(
        selectedBot.id,
        {
          welcomeMessage: welcomeMessage.trim(),
          themeColor,
          description: description.trim(),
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

  async function changeLogo(file?: File) {
    if (!botId || !currentOrgId || !canCustomize || logoWorking || saving) return;
    if (file && (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 1024 * 1024)) {
      setMessage("Choose a PNG, JPEG or WebP logo up to 1 MB.");
      return;
    }
    setLogoWorking(true);
    setMessage(null);
    try {
      if (file) await botsApi.uploadLogo(botId, currentOrgId, file);
      else await botsApi.removeLogo(botId, currentOrgId);
      await refresh();
      setPreviewKey((value) => value + 1);
      setMessage(file ? "Business logo updated." : "Default Botgenix logo restored.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not update the business logo.");
    } finally {
      setLogoWorking(false);
    }
  }

  if (currentOrgId && access?.orgId !== currentOrgId) {
    return <BrandLoader label="Checking plan…" className="min-h-[40vh] p-8 text-neutral-500" />;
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
              {canCustomize
                ? "Save changes, then test your bot from the chat bubble in the bottom-right corner."
                : "Use the chat bubble in the bottom-right corner to test your bot."}
            </p>
          </div>
          <button
            type="button"
            disabled={saving || logoWorking || Boolean(access?.error)}
            className={`btn inline-flex items-center gap-2 px-5 py-2.5 disabled:opacity-50 ${canCustomize ? "btn-primary" : "btn-secondary"}`}
            aria-label={locked ? "Upgrade to customize" : undefined}
            onClick={locked ? showUpgrade : () => void save()}
          >
            {locked ? <LockIcon className="size-4" /> : null}
            {saving ? <BrandLoader label="Saving…" size="small" inline /> : "Save changes"}
          </button>
        </section>
        {access?.error ? (
          <p role="alert" className="rounded-xl border border-neutral-200 bg-surface p-4 text-sm text-neutral-700">{access.error}</p>
        ) : locked ? (
          <button type="button" onClick={showUpgrade} className="flex items-center gap-3 rounded-2xl border border-primary-500/25 bg-primary-500/10 p-4 text-left text-sm text-neutral-900 hover:bg-primary-500/15">
            <LockIcon className="size-5 shrink-0 text-primary-500" />
            <span className="flex-1"><strong className="block">Upgrade to customize</strong> Business logos, custom colors, and welcome messages are available on Pro and Business.</span>
            <span className="shrink-0 rounded-full bg-primary-500/15 px-2.5 py-1 text-xs font-semibold">Pro+</span>
          </button>
        ) : null}
        {message ? (
          <p className="rounded-xl bg-primary-50 p-4 text-body-sm text-primary-700">
            {message}
          </p>
        ) : null}
        <div className="workspace-panel w-full max-w-2xl overflow-hidden rounded-2xl border bg-surface">
          <section className="min-w-0 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-lg font-semibold text-neutral-900">Bot settings</h2>
              {locked ? <span className="inline-flex items-center gap-1 rounded-full bg-primary-500/10 px-2.5 py-1 text-xs font-semibold text-neutral-700"><LockIcon className="size-3.5" /> Pro+</span> : null}
            </div>
            <div className="relative mt-5 rounded-xl">
              <fieldset disabled={!canCustomize} className="min-w-0 space-y-4 disabled:opacity-55">
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3">
                  <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-neutral-50">
                    <Image src={businessLogo || "/botgenix-mark.png"} alt="" width={32} height={32} className="size-8 object-contain" unoptimized={Boolean(businessLogo)} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <label htmlFor="business-logo" className="block text-sm font-semibold text-neutral-900">Business logo</label>
                    <p className="text-xs text-neutral-500">PNG, JPEG or WebP, up to 1 MB.</p>
                    <input id="business-logo" type="file" accept="image/png,image/jpeg,image/webp" className="block w-full min-w-0 text-xs" disabled={logoWorking || saving} onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      event.currentTarget.value = "";
                      if (file) void changeLogo(file);
                    }} />
                  </div>
                  {logoWorking ? <BrandLoader label="Updating logo…" inline size="small" /> : businessLogo ? (
                    <button type="button" className="btn btn-secondary px-3 py-2 text-xs" disabled={saving} onClick={() => void changeLogo()}>Remove logo</button>
                  ) : null}
                </div>
                <label className="block text-sm font-medium text-neutral-700">
                  Welcome message
                  <textarea
                    className="input mt-1.5 min-h-20 w-full resize-y"
                    value={welcomeMessage}
                    onChange={(event) => setWelcomeMessage(event.target.value)}
                  />
                </label>
                <label className="block text-sm font-medium text-neutral-700">
                  Description
                  <textarea
                    className="input mt-1.5 min-h-16 w-full resize-y"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </label>
                <fieldset className="min-w-0">
                  <legend className="text-sm font-medium text-neutral-700">Theme color</legend>
                  <div className="mt-1.5 flex max-w-56 items-center gap-2">
                    <input
                      aria-label="Pick theme color"
                      type="color"
                      value={themeColor}
                      onChange={(event) => setThemeColor(event.target.value)}
                      className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-neutral-200 bg-surface p-1"
                    />
                    <input
                      aria-label="Theme color hex code"
                      className="input min-w-0 flex-1 font-mono"
                      value={themeColor}
                      onChange={(event) => setThemeColor(event.target.value)}
                    />
                  </div>
                </fieldset>
              </fieldset>
              {locked ? (
                <button
                  type="button"
                  onClick={showUpgrade}
                  aria-label="Upgrade to customize bot settings"
                  className="absolute inset-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
                />
              ) : null}
            </div>
          </section>
        </div>
      </div>
      <div
        ref={previewPanel}
        id="live-widget-preview"
        hidden={!previewOpen}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.target === event.currentTarget) closePreview();
        }}
        className="fixed right-4 bottom-[84px] z-40 h-[min(650px,calc(100dvh_-_100px))] w-[min(414px,calc(100vw_-_32px))] overflow-hidden rounded-[28px] border border-border bg-surface shadow-[0_24px_64px_#1d144645] sm:right-6"
      >
        {liveOpened ? <WidgetChat key={`${selectedBot.id}-${previewKey}`} botId={selectedBot.id} embedded onClose={closePreview} /> : null}
      </div>
      <button
        ref={launcher}
        type="button"
        aria-label={previewOpen ? "Close live chat preview" : "Open live chat preview"}
        aria-expanded={previewOpen}
        aria-controls="live-widget-preview"
        onClick={() => {
          if (previewOpen) {
            closePreview();
          } else {
            setLiveOpened(true);
            setPreviewOpen(true);
            requestAnimationFrame(() => previewPanel.current?.focus());
          }
        }}
        className="fixed right-4 bottom-4 z-40 grid size-[60px] place-items-center rounded-2xl drop-shadow-[0_8px_14px_#4b279955] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:right-6"
      >
        <Image src="/botgenix-chat-bubble.svg" alt="" width={60} height={60} />
        <Image src="/botgenix-mark.png" alt="" width={16} height={24} className="absolute top-[15px] left-1/2 h-6 -translate-x-1/2 object-contain" />
      </button>
      {locked ? (
        <dialog
          ref={upgradeDialog}
          aria-labelledby="customization-upgrade-title"
          className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-surface p-6 text-neutral-900 shadow-xl backdrop:bg-black/50"
        >
          <span className="mb-4 grid size-11 place-items-center rounded-xl bg-primary-500/10 text-primary-500"><LockIcon className="size-5" /></span>
          <h2 id="customization-upgrade-title" className="font-headline text-xl font-semibold">Upgrade to customize</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">Choose Pro or Business to add your logo and edit your bot’s theme and welcome message.</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn btn-secondary px-4 py-2" onClick={() => upgradeDialog.current?.close()}>Not now</button>
            <Link href="/dashboard/settings/billing" className="btn btn-primary px-4 py-2">View plans</Link>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
