import { DEFAULT_CHUNK_SIZE } from "./chunk.constants";

export const chunkText = (text: string, chunkSize = DEFAULT_CHUNK_SIZE) => {
  const chunks: string[] = [];

  for (let i = 0; i < text.length; i += chunkSize) {
    chunks.push(text.slice(i, i + chunkSize));
  }

  return chunks;
};
