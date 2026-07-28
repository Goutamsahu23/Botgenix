"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useOrg } from "@/components/providers/OrgProvider";
import * as botsApi from "@/lib/api/bots";
import type { CreateBotInput } from "@/lib/api/bots";
import type { Bot } from "@/lib/api/types";

const STORAGE_KEY = "botgenix:botId";

type SelectedBotContextValue = {
  bots: Bot[];
  selectedBot: Bot | null;
  selectedBotId: string | null;
  setSelectedBotId: (id: string | null) => void;
  refresh: () => Promise<void>;
  createBot: (input: CreateBotInput) => Promise<Bot>;
  loading: boolean;
  error: string | null;
};

const SelectedBotContext = createContext<SelectedBotContextValue | null>(null);

export function SelectedBotProvider({ children }: { children: React.ReactNode }) {
  const { currentOrgId } = useOrg();
  const [bots, setBots] = useState<Bot[]>([]);
  const [selectedBotId, setSelectedBotIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setSelectedBotId = useCallback((id: string | null) => {
    setSelectedBotIdState(id);
    if (id) localStorage.setItem(STORAGE_KEY, id);
    else localStorage.removeItem(STORAGE_KEY);
  }, []);

  const applyBots = useCallback(
    (nextBots: Bot[]) => {
      setBots(nextBots);
      const storedId = localStorage.getItem(STORAGE_KEY);
      const nextId =
        nextBots.find((bot) => bot.id === storedId)?.id ??
        nextBots[0]?.id ??
        null;
      setSelectedBotId(nextId);
    },
    [setSelectedBotId],
  );

  const refresh = useCallback(async () => {
    if (!currentOrgId) {
      setBots([]);
      setSelectedBotId(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      applyBots(await botsApi.list(currentOrgId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load bots.");
    } finally {
      setLoading(false);
    }
  }, [applyBots, currentOrgId, setSelectedBotId]);

  useEffect(() => {
    queueMicrotask(() => void refresh());
  }, [refresh]);

  const createBot = useCallback(
    async (input: CreateBotInput) => {
      if (!currentOrgId) throw new Error("Select an organization first.");
      const bot = await botsApi.create(input, currentOrgId);
      setBots((current) => [...current, bot]);
      setSelectedBotId(bot.id);
      return bot;
    },
    [currentOrgId, setSelectedBotId],
  );

  const selectedBot =
    bots.find((bot) => bot.id === selectedBotId) ?? null;

  const value = useMemo(
    () => ({
      bots,
      selectedBot,
      selectedBotId,
      setSelectedBotId,
      refresh,
      createBot,
      loading,
      error,
    }),
    [
      bots,
      selectedBot,
      selectedBotId,
      setSelectedBotId,
      refresh,
      createBot,
      loading,
      error,
    ],
  );

  return (
    <SelectedBotContext.Provider value={value}>
      {children}
    </SelectedBotContext.Provider>
  );
}

export function useSelectedBot(): SelectedBotContextValue {
  const context = useContext(SelectedBotContext);
  if (!context) {
    throw new Error("useSelectedBot must be used within SelectedBotProvider");
  }
  return context;
}
