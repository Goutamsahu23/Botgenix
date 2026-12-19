import { apiFetch, getApiBaseUrl } from "./client";
import { ApiError } from "./errors";

export type RetrievedChunk = {
  id: string;
  documentId: string;
  fileName?: string;
  chunkIndex?: number;
  page?: number;
  content: string;
};

export type ChatMessage = {
  id: string;
  conversationId: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  retrievedChunks: RetrievedChunk[] | null;
  inputTokens: number | null;
  outputTokens: number | null;
  contextFound: boolean | null;
  createdAt: string;
  feedback: MessageFeedback | null;
};

export type MessageFeedback = {
  id: string;
  messageId: string;
  rating: "THUMBS_UP" | "THUMBS_DOWN";
  comment: string | null;
  createdAt: string;
};

export type Conversation = {
  id: string;
  organizationId: string;
  botId: string;
  visitorId: string | null;
  createdAt: string;
  messages?: ChatMessage[];
};

export type SendMessageInput = {
  question: string;
  conversationId: string;
  visitorId?: string;
};

export type SendMessageResult = {
  answer: string;
  conversationId: string;
  messageId: string;
  inputTokens: number | null;
  outputTokens: number | null;
  retrievedChunks: RetrievedChunk[];
  conversation: Conversation;
};

export type StreamMessageEvent =
  | { type: "start"; conversationId: string }
  | { type: "token"; content: string }
  | {
      type: "done";
      answer: string;
      conversationId: string;
      messageId: string;
      inputTokens: number | null;
      outputTokens: number | null;
      retrievedChunks: RetrievedChunk[];
      callbackOffered?: boolean;
    }
  | { type: "error"; message: string };

const widgetHeaders = (widgetToken: string) => ({
  "x-widget-token": widgetToken,
});

export const createSession = (widgetToken: string, visitorId?: string) =>
  apiFetch<Conversation>("/api/v1/chat/session", {
    method: "POST",
    body: visitorId ? { visitorId } : {},
    headers: widgetHeaders(widgetToken),
    auth: false,
  });

export const sendMessage = (
  input: SendMessageInput,
  widgetToken: string,
) =>
  apiFetch<SendMessageResult>("/api/v1/chat/message", {
    method: "POST",
    body: input,
    headers: widgetHeaders(widgetToken),
    auth: false,
  });

function parseEventBlock(block: string): StreamMessageEvent | null {
  const data = block
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");

  return data ? (JSON.parse(data) as StreamMessageEvent) : null;
}

export async function* streamMessage(
  input: SendMessageInput,
  widgetToken: string,
  signal?: AbortSignal,
): AsyncGenerator<StreamMessageEvent> {
  const response = await fetch(`${getApiBaseUrl()}/api/v1/chat/message/stream`, {
    method: "POST",
    credentials: "include",
    headers: {
      "content-type": "application/json",
      ...widgetHeaders(widgetToken),
    },
    body: JSON.stringify(input),
    signal,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string;
      code?: string;
      details?: unknown;
      limitType?: string;
    } | null;
    throw new ApiError({
      status: response.status,
      code: body?.code ?? "HTTP_ERROR",
      message: body?.message ?? response.statusText ?? "Request failed",
      details: body?.details,
      limitType: body?.limitType,
    });
  }

  if (!response.body) {
    throw new ApiError({
      status: response.status,
      code: "STREAM_UNAVAILABLE",
      message: "The response stream is unavailable.",
    });
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done }).replace(/\r\n/g, "\n");

      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        const event = parseEventBlock(block);
        if (event) yield event;
      }

      if (done) break;
    }

    const finalEvent = parseEventBlock(buffer);
    if (finalEvent) yield finalEvent;
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export const requestCallback = (
  input: { conversationId: string; messageId: string; phone: string; name?: string; email?: string },
  widgetToken: string,
) => apiFetch<{ requested: boolean }>("/api/v1/chat/callbacks", {
  method: "POST",
  body: input,
  headers: widgetHeaders(widgetToken),
  auth: false,
});

export const rateConversation = (conversationId: string, score: number, widgetToken: string) =>
  apiFetch<{ score: number }>("/api/v1/chat/ratings", {
    method: "POST",
    body: { conversationId, score },
    headers: widgetHeaders(widgetToken),
    auth: false,
  });

export const getHistory = (
  conversationId: string,
  widgetToken: string,
) =>
  apiFetch<Conversation>(
    `/api/v1/chat/history/${encodeURIComponent(conversationId)}`,
    { headers: widgetHeaders(widgetToken), auth: false },
  );

export const feedback = (
  input: {
    messageId: string;
    rating: "THUMBS_UP" | "THUMBS_DOWN";
    comment?: string;
  },
  widgetToken: string,
) =>
  apiFetch<{
    messageId: string;
    conversationId: string;
    feedback: MessageFeedback;
  }>("/api/v1/chat/feedback", {
    method: "POST",
    body: input,
    headers: widgetHeaders(widgetToken),
    auth: false,
  });
