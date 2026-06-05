import { groq } from "@/config/groq";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export const generateAIResponse = async (messages: ChatMessage[]) => {
  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
  });

  return response.choices[0].message.content;
};
