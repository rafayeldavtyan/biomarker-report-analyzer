import { NextResponse } from "next/server";
import { analyzeLabPdfText } from "@/lib/analyzeLabText";
import { MAX_PDF_UPLOAD_BYTES } from "@/lib/constants";
import { extractPdfText } from "@/lib/extractPdfText";
import { isLikelyPdfBuffer } from "@/lib/isLikelyPdfBuffer";
import { resolveLlmEnv } from "@/lib/llmEnv";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request) {
  if (!resolveLlmEnv()) {
    return NextResponse.json(
      {
        error:
          "Missing GROQ_API_KEY or OPENAI_API_KEY. Add one to your environment.",
      },
      { status: 503 },
    );
  }

  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const file = form.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Field \"file\" with a PDF is required." }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());

  if (buf.byteLength === 0) {
    return NextResponse.json({ error: "Empty file." }, { status: 400 });
  }

  if (buf.byteLength > MAX_PDF_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        error: `File exceeds maximum size of ${MAX_PDF_UPLOAD_BYTES / (1024 * 1024)} MB.`,
      },
      { status: 413 },
    );
  }

  if (!isLikelyPdfBuffer(buf)) {
    return NextResponse.json(
      { error: "File is not a valid PDF (missing PDF header)." },
      { status: 415 },
    );
  }

  let extracted: string;

  try {
    extracted = await extractPdfText(buf);
  } catch (e) {
    const message = e instanceof Error ? e.message : "PDF read failed.";
    return NextResponse.json({ error: message }, { status: 422 });
  }

  try {
    const analysis = await analyzeLabPdfText(extracted);
    return NextResponse.json({
      filename: file.name,
      pagesTextLength: extracted.length,
      ...analysis,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Analysis failed.";

    return NextResponse.json({ error: message }, { status: 502 });
  }
}
