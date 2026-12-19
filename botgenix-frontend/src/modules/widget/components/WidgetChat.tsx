"use client";

import { BrandLoader } from "@/components/BrandLoader";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import * as chatApi from "@/lib/api/chat";
import * as widgetApi from "@/lib/api/widget";
import type { WidgetConfig } from "@/lib/api/widget";
import { ApiError } from "@/lib/api/errors";
import { ArrowUpIcon, FileTextIcon } from "@/lib/icons";
import { CallbackOffer } from "./CallbackOffer";
import { ConversationRating } from "./ConversationRating";
import { isClosingMessage } from "./isClosingMessage";
import "./WidgetChat.css";

const subscribeToFrame = () => () => {};
const isInFrame = () => window.self !== window.top;
const isOnServer = () => false;

type ChatBubble = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  callbackMessageId?: string;
};

type WidgetChatProps = {
  botId: string;
  parentOrigin?: string;
  embedded?: boolean;
  onClose?: () => void;
};

export function WidgetChat({
  botId,
  parentOrigin,
  embedded = false,
  onClose,
}: WidgetChatProps) {
  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatBubble[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [hasReply, setHasReply] = useState(false);
  const [ratingState, setRatingState] = useState<"idle" | "offered" | "rated" | "dismissed">("idle");
  const [error, setError] = useState<string | null>(null);
  const inIframe = useSyncExternalStore(subscribeToFrame, isInFrame, isOnServer);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const questionInput = useRef<HTMLInputElement>(null);
  const activeReply = useRef<AbortController | null>(null);

  const theme = config?.themeColor || "#6749db";

  const closeWidget = useCallback(() => {
    if (onClose) onClose();
    else window.parent.postMessage({ type: "botgenix:close" }, parentOrigin || "*");
  }, [onClose, parentOrigin]);
  const canClose = Boolean(onClose) || inIframe;

  const bootstrap = useCallback(async () => {
    setLoading(true);
    setSending(false);
    setHasReply(false);
    setRatingState("idle");
    setInput("");
    setConfig(null);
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
    const timer = window.setTimeout(() => void bootstrap(), 0);
    return () => {
      window.clearTimeout(timer);
      activeReply.current?.abort();
    };
  }, [bootstrap]);

  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: messages.length > 1 ? transcriptRef.current.scrollHeight : 0 });
  }, [messages, sending]);

  const onSend = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || !conversationId || !input.trim() || activeReply.current) return;

    const question = input.trim();
    setInput("");
    setError(null);

    const userMessage: ChatBubble = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    };
    if (hasReply && ratingState === "idle" && isClosingMessage(question)) {
      setMessages((previous) => [...previous, userMessage]);
      setRatingState("offered");
      return;
    }

    const controller = new AbortController();
    activeReply.current = controller;
    setSending(true);
    const assistantId = `assistant-${Date.now()}`;

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantId, role: "assistant", content: "" },
    ]);

    let assembled = "";
    let visibleLength = 0;
    let resolveDrain: (() => void) | undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderText = (content: string) => {
      setMessages((prev) => prev.map((message) =>
        message.id === assistantId ? { ...message, content } : message
      ));
    };
    const timer = window.setInterval(() => {
      const characters = Array.from(assembled);
      const remaining = characters.length - visibleLength;
      if (remaining > 0) {
        visibleLength += reducedMotion ? remaining : Math.min(remaining, Math.max(1, Math.ceil(remaining / 15)));
        renderText(characters.slice(0, visibleLength).join(""));
      }
      if (visibleLength >= characters.length) resolveDrain?.();
    }, 26);
    controller.signal.addEventListener("abort", () => {
      window.clearInterval(timer);
      resolveDrain?.();
    }, { once: true });

    try {
      let completed = false;
      for await (const eventItem of chatApi.streamMessage(
        { question, conversationId },
        token,
        controller.signal,
      )) {
        if (eventItem.type === "token") {
          assembled += eventItem.content;
        }
        if (eventItem.type === "done") {
          completed = true;
          assembled = eventItem.answer;
          if (!controller.signal.aborted && visibleLength < Array.from(assembled).length) {
            await new Promise<void>((resolve) => { resolveDrain = resolve; });
          }
          if (controller.signal.aborted) return;
          setHasReply(true);
          const callbackMessageId = eventItem.callbackOffered ? eventItem.messageId : undefined;
          const sources = callbackMessageId ? [] : [...new Set(eventItem.retrievedChunks.flatMap((chunk) =>
            chunk.fileName && chunk.page ? [`${chunk.fileName}, page ${chunk.page}`] : []
          ))];
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantId
                ? { ...message, content: assembled, sources, callbackMessageId }
                : message,
            ),
          );
        }
        if (eventItem.type === "error") {
          throw new Error(eventItem.message);
        }
      }
      if (!completed && !controller.signal.aborted) {
        throw new Error("The reply was interrupted. Please try again.");
      }
    } catch (err) {
      if (controller.signal.aborted) return;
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
      window.clearInterval(timer);
      if (activeReply.current === controller) activeReply.current = null;
      if (!controller.signal.aborted) setSending(false);
    }
  };

  return (
    <section
      aria-label={config?.name ? `Chat with ${config.name}` : "Botgenix chat"}
      className={`widget-chat-shell${embedded ? " widget-chat-embedded" : ""}`}
      style={{ "--widget-accent": theme } as CSSProperties}
      onKeyDown={(event) => {
        if (event.key === "Escape" && canClose) closeWidget();
      }}
    >
      <header className="widget-chat-header">
        <div className="widget-chat-brand">
          {config?.logoUrl ? (
            <Image src={config.logoUrl} alt="" width={32} height={32} className="size-8 object-contain" unoptimized />
          ) : (
            <Image src="/botgenix-mark.png" alt="" width={20} height={30} />
          )}
        </div>
        <div className="widget-chat-heading">
          <h1>{config?.name || "Botgenix chat"}</h1>
          {config ? <p><span aria-hidden="true" /> AI assistant</p> : null}
        </div>
        {canClose ? (
          <button type="button" onClick={closeWidget} aria-label="Close chat" className="widget-chat-close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
      </header>

      {loading ? (
        <div className="widget-chat-state">
          <BrandLoader label="Starting assistant…" />
        </div>
      ) : !config ? (
        <div className="widget-chat-state">
          <p role="alert">{error || "Unable to start the chatbot."}</p>
          <button type="button" className="widget-chat-retry" onClick={() => void bootstrap()}>Retry</button>
        </div>
      ) : (
        <>
          <div ref={transcriptRef} className="widget-chat-transcript" role="log" aria-label="Conversation" aria-live="off">
            {messages.map((message, index) => (
              <article key={message.id} className={`widget-chat-message widget-chat-message-${message.role}`}>
                <p className="widget-chat-author">{message.role === "user" ? "You" : config.name}</p>
                <div className="widget-chat-bubble">
                  {message.content ? (
                    <p className="widget-chat-copy">
                      {message.content}
                      {sending && index === messages.length - 1 && message.role === "assistant" && !message.callbackMessageId ? (
                        <span className="widget-chat-caret" aria-hidden="true" />
                      ) : null}
                    </p>
                  ) : sending ? (
                    <BrandLoader label="Preparing a reply…" size="small" inline />
                  ) : null}
                  {message.callbackMessageId && conversationId && token ? (
                    <CallbackOffer conversationId={conversationId} messageId={message.callbackMessageId} token={token} />
                  ) : null}
                  {message.sources?.length ? (
                    <div className="widget-chat-sources">
                      <p>Sources</p>
                      <ul>
                        {message.sources.map((source) => (
                          <li key={source}><FileTextIcon aria-hidden="true" className="size-3.5 shrink-0" />{source}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
          {error ? <p className="widget-chat-error" role="alert">{error}</p> : null}
          <footer className="widget-chat-footer">
            {ratingState === "offered" && conversationId && token ? (
              <ConversationRating
                conversationId={conversationId}
                token={token}
                onDismiss={() => setRatingState("dismissed")}
                onRated={() => setRatingState("rated")}
              />
            ) : null}
            {ratingState === "rated" ? <p className="widget-rating" role="status">Thanks for rating your chat!</p> : null}
            {config.suggestedQuestions?.length ? (
              <div className="widget-chat-suggestions" role="group" aria-label="Suggested questions">
                {config.suggestedQuestions.map((question) => (
                  <button key={question} type="button" disabled={sending} onClick={() => {
                    setInput(question);
                    questionInput.current?.focus();
                  }}>
                    {question}
                  </button>
                ))}
              </div>
            ) : null}
                <form onSubmit={onSend} className="widget-chat-composer">
                  <input
                    ref={questionInput}
                    aria-label="Your question"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Ask a question…"
                    disabled={sending}
                  />
                  <button type="submit" disabled={sending || !input.trim()} aria-label="Send question" title="Send question">
                    <ArrowUpIcon aria-hidden="true" className="size-5" />
                  </button>
                </form>
            <div className="widget-chat-credit">
              <span>Powered by</span>
              <Image src="/botgenix-wordmark.png" alt="Botgenix" width={60} height={14} />
            </div>
          </footer>
        </>
      )}
    </section>
  );
}
