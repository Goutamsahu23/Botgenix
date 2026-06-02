import { prisma } from "@/config/database";

import { searchKnowledge }
  from "@/services/search/meilisearch.service";

import { normalizeQuery }
  from "@/utils/normalizeQuery";

import { buildPrompt }
  from "@/services/ai/promptBuilder";

import { generateAIResponse }
  from "@/services/ai/groq.service";

export const askQuestion =
  async (
    organizationId: string,
    botId: string,
    question: string
  ) => {
    const normalized =
      normalizeQuery(question);

    const hits =
    await searchKnowledge(
      organizationId,
      botId,
      normalized
    );

    const context = hits
      .map((hit: any) => hit.content)
      .join("\n");

    const prompt =
      buildPrompt(
        context,
        question
      );

    const answer =
      await generateAIResponse(
        prompt
      );

    const conversation =
      await prisma.conversation.create({
        data: {
          organizationId,
          botId,

          messages: {
            create: [
              {
                role: "USER",
                content: question,
              },

              {
                role: "ASSISTANT",
                content: answer || "",
              },
            ],
          },
        },
      });

    return {
      answer,
      conversation,
    };
  };