import { PDFParse } from "pdf-parse";

export const extractPdfText = async (buffer: Buffer) => {
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    return result;
  } finally {
    await parser.destroy();
  }
};
