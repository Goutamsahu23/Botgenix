import { groq } from "@/config/groq";
import { createModuleLogger } from "@/utils/logger";

import { GROQ_MAX_COMPLETION_TOKENS, GROQ_MODEL } from "./ai.constants";
import type { AICompletionResult, ChatMessage } from "./ai.types";

const log = createModuleLogger("groq");

export type { AICompletionResult, ChatMessage } from "./ai.types";

export const generateAIResponse = async (
  messages: ChatMessage[]
): Promise<AICompletionResult> => {
  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages,
    max_completion_tokens: GROQ_MAX_COMPLETION_TOKENS,
  });

  const result = {
    content: response.choices[0].message.content,
    inputTokens: response.usage?.prompt_tokens ?? null,
    outputTokens: response.usage?.completion_tokens ?? null,
  };

  log.debug(
    {
      model: GROQ_MODEL,
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
    },
    "Groq completion generated"
  );

  return result;
};

export async function* streamAIResponse(
  messages: ChatMessage[]
): AsyncGenerator<{ type: "token"; content: string }> {
  const stream = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages,
    max_completion_tokens: GROQ_MAX_COMPLETION_TOKENS,
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;

    if (content) {
      yield { type: "token", content };
    }
  }
}

/** Rough token estimate when streaming usage is unavailable */
export const estimateTokenCount = (text: string) =>
  Math.max(1, Math.ceil(text.length / 4));

export const estimateInputTokens = (messages: ChatMessage[]) =>
  estimateTokenCount(messages.map((message) => message.content).join("\n"));
