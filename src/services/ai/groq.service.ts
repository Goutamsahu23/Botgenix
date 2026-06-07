import { groq } from "@/config/groq";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type AICompletionResult = {
  content: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
};

export const generateAIResponse = async (
  messages: ChatMessage[]
): Promise<AICompletionResult> => {
  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
  });

  return {
    content: response.choices[0].message.content,
    inputTokens: response.usage?.prompt_tokens ?? null,
    outputTokens: response.usage?.completion_tokens ?? null,
  };
};

export async function* streamAIResponse(
  messages: ChatMessage[]
): AsyncGenerator<{ type: "token"; content: string }> {
  const stream = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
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
