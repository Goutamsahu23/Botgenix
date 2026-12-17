"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as chatApi from "@/lib/api/chat";
import * as widgetApi from "@/lib/api/widget";
import type { WidgetConfig } from "@/lib/api/widget";
import { ApiError } from "@/lib/api/errors";

type ChatBubble = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};

type WidgetChatProps = {
  botId: string;
  parentOrigin?: string;
  embedded?: boolean;
};

export function WidgetChat({
  botId,
  parentOrigin,
  embedded = false,
}: WidgetChatProps) {
  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatBubble[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inIframe, setInIframe] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const theme = config?.themeColor ?? "#4361EE";

  useEffect(() => {
    setInIframe(window.self !== window.top);
  }, []);

  const closeWidget = useCallback(() => {
    window.parent.postMessage({ type: "botgenix:close" }, parentOrigin || "*");
  }, [parentOrigin]);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const nextConfig = await widgetApi.getPublicConfig(botId);
      const minted = await widgetApi.mintPublicToken(botId, {
        origin: parentOrigin || window.location.origin,
      });
      const session = await chatApi.createSession(minted.token);

      setConfig(nextConfig);
      setToken(minted.token);
      setConversationId(session.id);
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: nextConfig.welcomeMessage,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to start the chatbot.",
      );
    } finally {
      setLoading(false);
    }
  }, [botId, parentOrigin]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const onSend = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || !conversationId || !input.trim() || sending) return;

    const question = input.trim();
    setInput("");
    setSending(true);
    setError(null);

    const userMessage: ChatBubble = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    };
    const assistantId = `assistant-${Date.now()}`;

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantId, role: "assistant", content: "" },
    ]);

    try {
      let assembled = "";
      for await (const eventItem of chatApi.streamMessage(
        { question, conversationId },
        token,
      )) {
        if (eventItem.type === "token") {
          assembled += eventItem.content;
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantId
                ? { ...message, content: assembled }
                : message,
            ),
          );
        }
        if (eventItem.type === "done") {
          assembled = eventItem.answer;
          const sources = [...new Set(eventItem.retrievedChunks.flatMap((chunk) =>
            chunk.fileName && chunk.page ? [`${chunk.fileName}, page ${chunk.page}`] : []
          ))];
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantId
                ? { ...message, content: assembled, sources }
                : message,
            ),
          );
        }
        if (eventItem.type === "error") {
          throw new Error(eventItem.message);
        }
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to send message.";
      setError(message);
      setMessages((prev) =>
        prev.map((item) =>
          item.id === assistantId
            ? {
                ...item,
                content:
                  item.content ||
                  "Sorry — I couldn't answer that just now. Please try again.",
              }
            : item,
        ),
      );
    } finally {
      setSending(false);
    }
  };

  const shellClass = useMemo(
    () =>
      embedded
        ? "flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface"
        : "mx-auto flex h-[min(720px,100dvh)] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-xl",
    [embedded],
  );

  if (loading) {
    return (
      <div className={`${shellClass} items-center justify-center p-6`}>
        <p className="text-sm text-neutral-500">Starting assistant...</p>
      </div>
    );
  }

  if (error && !config) {
    return (
      <div className={`${shellClass} items-center justify-center gap-3 p-6`}>
        <p className="text-center text-sm text-red-600">{error}</p>
        <button
          type="button"
          onClick={() => void bootstrap()}
          className="rounded-full px-4 py-2 text-sm font-medium text-white"
          style={{ backgroundColor: theme }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={shellClass}>
      <header
        className="flex shrink-0 items-center gap-3 px-4 py-3 text-white"
        style={{ backgroundColor: theme }}
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-bold">
          {(config?.name ?? "B").slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{config?.name}</p>
          <p className="text-xs text-white/80">Powered by Botgenix</p>
        </div>
        {inIframe ? (
          <button
            type="button"
            onClick={closeWidget}
            aria-label="Close chat"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        ) : null}
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-neutral-50 px-4 py-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                message.role === "user"
                  ? "text-white"
                  : "border border-border bg-surface text-neutral-800"
              }`}
              style={
                message.role === "user" ? { backgroundColor: theme } : undefined
              }
            >
              {message.content || (sending ? "..." : "")}
              {message.sources && message.sources.length > 0 ? (
                <div className="mt-2 border-t border-border pt-2 text-xs text-neutral-600">
                  <p className="font-semibold">Sources</p>
                  <ul className="break-words">
                    {message.sources.map((source) => <li key={source}>{source}</li>)}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error ? (
        <div className="shrink-0 border-t border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={onSend}
        className="mt-auto flex shrink-0 gap-2 border-t border-border bg-surface p-3"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask a question..."
          className="flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-primary-400"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-full px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          style={{ backgroundColor: theme }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
