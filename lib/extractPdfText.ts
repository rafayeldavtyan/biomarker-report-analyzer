import pdfParse from "pdf-parse";

export async function extractPdfText(buffer: Buffer): Promise<string> {
  const { text, numpages } = await pdfParse(buffer);
  const cleaned = text.replace(/\f/g, "\n").replace(/\r\n/g, "\n").trim();

  if (!cleaned || numpages === 0) {
    throw new Error("Could not extract readable text from this PDF.");
  }

  return cleaned;
}
