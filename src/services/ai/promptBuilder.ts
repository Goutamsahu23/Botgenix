export const buildPrompt = (
    context: string,
    question: string
  ) => {
    return `
  You are a helpful AI assistant.
  
  Answer ONLY from the provided context.
  
  Context:
  ${context}
  
  Question:
  ${question}
  `;
  };