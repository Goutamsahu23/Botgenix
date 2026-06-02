import { groq } from "@/config/groq";

export const generateAIResponse =
  async (prompt: string) => {
    const response =
      await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",

        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

    return response.choices[0]
      .message.content;
  };