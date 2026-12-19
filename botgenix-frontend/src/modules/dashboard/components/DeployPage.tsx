"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useOrg } from "@/components/providers/OrgProvider";
import { apiKeysApi, botsApi, widgetApi } from "@/lib/api";
import type { ApiKey } from "@/lib/api/api-keys";
import type { Bot } from "@/lib/api/types";

export function DeployPage() {
  const { currentOrgId, loading: orgLoading } = useOrg();
  const [bots, setBots] = useState<Bot[]>([]);
  const [botId, setBotId] = useState("");
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [domains, setDomains] = useState("");
  const [keyName, setKeyName] = useState("");
  const [rawKey, setRawKey] = useState("");
  const [widgetToken, setWidgetToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");

  const selectedBot = useMemo(() => bots.find((bot) => bot.id === botId), [bots, botId]);
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/+$/, "");
  const snippet = `<script src="${appUrl}/embed.js" data-bot-id="${botId || "BOT_ID"}" data-app-url="${appUrl}" async></script>`;

  useEffect(() => {
    if (!currentOrgId) {
      queueMicrotask(() => setLoading(false));
      return;
    }
    let active = true;
    queueMicrotask(() => {
      if (active) setLoading(true);
    });
    botsApi.list(currentOrgId)
      .then((result) => {
        if (!active) return;
        setBots(result);
        const stored = window.localStorage.getItem("botgenix:botId");
        const next = result.find((bot) => bot.id === stored)?.id ?? result[0]?.id ?? "";
        setBotId(next);
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to load bots.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentOrgId]);

  const loadKeys = useCallback(async () => {
    if (!currentOrgId || !botId) {
      setKeys([]);
      return;
    }
    try {
      setKeys(await apiKeysApi.list(botId, currentOrgId));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load API keys.");
    }
  }, [botId, currentOrgId]);

  useEffect(() => {
    if (botId) window.localStorage.setItem("botgenix:botId", botId);
    queueMicrotask(() => {
      setDomains((selectedBot?.allowedDomains ?? []).join("\n"));
      setRawKey("");
      setWidgetToken("");
      void loadKeys();
    });
  }, [botId, selectedBot, loadKeys]);

  async function saveDomains() {
    if (!currentOrgId || !botId) return;
    setWorking("domains");
    setError("");
    try {
      const allowedDomains = domains.split(/[\n,]/).map((value) => value.trim()).filter(Boolean);
      const updated = await botsApi.update(botId, { allowedDomains }, currentOrgId);
      setBots((current) => current.map((bot) => bot.id === updated.id ? updated : bot));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to save domains.");
    } finally {
      setWorking("");
    }
  }

  async function createKey(event: FormEvent) {
    event.preventDefault();
    if (!currentOrgId || !botId || !keyName.trim()) return;
    setWorking("key");
    setError("");
    try {
      const created = await apiKeysApi.create(botId, { name: keyName.trim() }, currentOrgId);
      setRawKey(created.rawKey);
      setKeyName("");
      await loadKeys();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create API key.");
    } finally {
      setWorking("");
    }
  }

  async function removeKey(key: ApiKey) {
    if (!currentOrgId || !window.confirm(`Delete "${key.name}"?`)) return;
    setWorking(key.id);
    try {
      await apiKeysApi.remove(key.id, currentOrgId);
      setKeys((current) => current.filter((item) => item.id !== key.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to delete API key.");
    } finally {
      setWorking("");
    }
  }

  async function mintToken() {
    if (!currentOrgId || !botId) return;
    setWorking("token");
    setError("");
    try {
      const result = await widgetApi.mintPrivateToken(botId, currentOrgId);
      setWidgetToken(result.token);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to mint widget token.");
    } finally {
      setWorking("");
    }
  }

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
  }

  if (orgLoading || loading) return <BrandLoader label="Loading deployment settings…" className="min-h-[60vh]" />;
  if (!currentOrgId) return <State>Select an organization to configure deployment.</State>;

  return (
    <div className="workspace-page flex flex-1 flex-col gap-6 lg:gap-7">
      <div className="workspace-heading">
        <p className="text-label-sm font-semibold tracking-wider text-primary-500 uppercase">Publish</p>
        <h1 className="mt-1 font-headline text-headline-sm text-neutral-900">Deploy</h1>
        <p className="mt-1 text-body-md text-neutral-500">Secure your bot, embed the widget, and manage API access.</p>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-body-sm text-red-700">{error}</div>}
      {bots.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-neutral-200 bg-surface p-12 text-center">
          <h2 className="font-headline text-title-md text-neutral-900">Create a bot first</h2>
          <p className="mt-2 text-body-md text-neutral-500">A bot is required before you can generate deployment credentials.</p>
        </section>
      ) : (
        <>
          <label className="max-w-md text-label-sm font-semibold tracking-wider text-neutral-400 uppercase">
            Bot
            <select className="input mt-2 font-normal normal-case tracking-normal" value={botId} onChange={(event) => setBotId(event.target.value)}>
              {bots.map((bot) => <option key={bot.id} value={bot.id}>{bot.name}</option>)}
            </select>
          </label>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="Allowed domains" description="One hostname or origin per line. Leave empty to use backend defaults.">
              <textarea className="input mt-4 min-h-32 resize-y py-3" placeholder={"example.com\nhttps://app.example.com"} value={domains} onChange={(event) => setDomains(event.target.value)} />
              <button className="btn btn-primary mt-4 px-5 py-2.5" disabled={working === "domains"} onClick={() => void saveDomains()}>{working === "domains" ? <BrandLoader label="Saving…" size="small" inline /> : "Save domains"}</button>
            </Card>

            <Card title="Widget embed" description="Paste this before the closing body tag on your website.">
              <div className="workspace-code mt-4 rounded-xl p-4 text-body-sm">
                <code className="break-all">{snippet}</code>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="btn btn-secondary px-4 py-2" onClick={() => void copy(snippet)}>Copy snippet</button>
                <button className="btn btn-secondary px-4 py-2" disabled={working === "token"} onClick={() => void mintToken()}>{working === "token" ? <BrandLoader label="Minting…" size="small" inline /> : "Mint test token"}</button>
              </div>
              {widgetToken && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-body-sm text-amber-800">
                  <p className="font-semibold">Temporary widget token</p>
                  <button className="mt-1 max-w-full break-all text-left font-mono underline" onClick={() => void copy(widgetToken)}>{widgetToken}</button>
                </div>
              )}
            </Card>
          </div>

          <Card title="API keys" description="Keys are scoped to the selected bot. New secrets are only shown once.">
            <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={createKey}>
              <input className="input max-w-md" placeholder="Key name, e.g. Production" value={keyName} onChange={(event) => setKeyName(event.target.value)} required />
              <button className="btn btn-primary px-5 py-2.5" disabled={working === "key"}>{working === "key" ? <BrandLoader label="Creating…" size="small" inline /> : "Create API key"}</button>
            </form>
            {rawKey && (
              <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 text-body-sm text-green-800">
                <p className="font-semibold">Copy this secret now — it will not be shown again.</p>
                <button className="mt-2 break-all text-left font-mono underline" onClick={() => void copy(rawKey)}>{rawKey}</button>
              </div>
            )}
            {keys.length ? (
              <ul className="mt-5 divide-y divide-neutral-100">
                {keys.map((key) => (
                  <li key={key.id} className="flex flex-wrap items-center gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-body-md font-medium text-neutral-800">{key.name}</p>
                      <p className="font-mono text-body-sm text-neutral-500">{key.keyPrefix}••••••••</p>
                    </div>
                    <span className="text-body-sm text-neutral-400">{new Date(key.createdAt).toLocaleDateString()}</span>
                    <button className="text-body-sm font-medium text-red-600" disabled={working === key.id} onClick={() => void removeKey(key)}>Delete</button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-5 rounded-xl bg-neutral-50 p-6 text-center text-body-sm text-neutral-500">No API keys for this bot.</p>}
          </Card>
        </>
      )}
    </div>
  );
}

function Card({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <section className="workspace-panel rounded-2xl border border-border bg-surface p-5 shadow-sm lg:p-6"><h2 className="font-headline text-title-md text-neutral-900">{title}</h2><p className="mt-1 text-body-sm text-neutral-500">{description}</p>{children}</section>;
}

function State({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-[60vh] items-center justify-center p-8 text-body-md text-neutral-500">{children}</div>;
}
