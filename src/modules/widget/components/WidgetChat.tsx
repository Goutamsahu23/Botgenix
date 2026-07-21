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
  const bottomRef = useRef<HTMLDivElement>(null);

  const theme = config?.themeColor ?? "#4361EE";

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
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantId
                ? { ...message, content: assembled }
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
        ? "flex h-full min-h-0 w-full flex-col overflow-hidden bg-white"
        : "mx-auto flex h-[min(720px,100dvh)] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xl",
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
        <div className="flex size-9 items-center justify-center rounded-full bg-white/20 text-sm font-bold">
          {(config?.name ?? "B").slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{config?.name}</p>
          <p className="text-xs text-white/80">Powered by Botgenix</p>
        </div>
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
                  : "border border-neutral-200 bg-white text-neutral-800"
              }`}
              style={
                message.role === "user" ? { backgroundColor: theme } : undefined
              }
            >
              {message.content || (sending ? "..." : "")}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error ? (
        <div className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs text-red-700">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={onSend}
        className="flex shrink-0 gap-2 border-t border-neutral-200 bg-white p-3"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask a question..."
          className="flex-1 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-neutral-400"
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
