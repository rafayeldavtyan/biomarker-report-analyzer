import { analysisSchema, type AnalysisResult } from "./schemas";
import { createChatClient, resolveLlmEnv } from "./llmEnv";

const SYSTEM = `You are a clinical laboratory data assistant. Your job is to read raw text extracted from a laboratory PDF report (possibly in Spanish or other languages).

Rules:
1. Infer the patient's sex from the report (e.g. HOMBRE/MALE → male, MUJER/FEMALE → female). If unclear, use "unknown".
2. Compute age in full years at the time of the report using date of birth and the report/validation/reception date if both appear. If you cannot compute reliably, set ageYears to null but still classify using stated sex and reasonable defaults described in the text.
3. Extract EVERY numeric laboratory result you can associate with a named test/analyte. Skip headers, addresses, disclaimers, and accreditation footers. Include panel items (CBC, lipids, metabolic, urinalysis, hormones, etc.).
4. Standardize analyte names and units to common English clinical naming (e.g. "Hemoglobina" → "Hemoglobin"; use SI or conventional US units consistently per analyte—pick the most standard for that test and convert the numeric value when the conversion is straightforward; if conversion is ambiguous, keep the original numeric value and standardize the unit label to match that number).
5. For each biomarker, copy the reference interval as printed on the report into referenceRangeFromReport (translate bracket text to English if needed). If the report shows only a decision flag or qualitative result, numericValue may be null.
6. Assign exactly one classification for each biomarker using the patient's age and sex:
   - "optimal": Value lies in an evidence-based optimal or target range for this patient demographic (stricter than merely "within normal lab limits" when such targets exist—for example lipid goals, HbA1c targets, blood pressure equivalents if present, etc.).
   - "normal": Within the laboratory's stated reference interval on this report but not meeting the stricter optimal/target definition where that applies; OR no separate optimal target exists and the value is comfortably within the reference interval.
   - "out_of_range": Outside the stated reference interval, or critically abnormal even if interval is missing, or borderline with explicit risk per guidelines.
7. rationale: One short English sentence citing the comparison (e.g. "Within lab ref 12.5–17.2 g/dL and within typical optimal band for adult male.").

Return strict JSON matching the requested shape. Do not invent tests that are not supported by the extracted text.`;

export async function analyzeLabPdfText(
  extractedText: string,
): Promise<AnalysisResult> {
  const cfg = resolveLlmEnv();
  if (!cfg) {
    throw new Error(
      "Missing GROQ_API_KEY or OPENAI_API_KEY. Add one to your environment.",
    );
  }

  const client = createChatClient(cfg);

  const user = `Extracted PDF text follows. Parse and return JSON only.

--- BEGIN TEXT ---
${extractedText.slice(0, 120_000)}
--- END TEXT ---

Return a JSON object with shape:
{
  "patient": {
    "sex": "male" | "female" | "unknown",
    "ageYears": number | null,
    "dateOfBirthRaw": string (optional),
    "reportDateRaw": string (optional)
  },
  "biomarkers": [
    {
      "rawName": string,
      "standardizedName": string,
      "rawValue": string,
      "numericValue": number | null,
      "standardizedUnit": string,
      "referenceRangeFromReport": string (optional),
      "classification": "optimal" | "normal" | "out_of_range",
      "rationale": string
    }
  ]
}`;

  const completion = await client.chat.completions.create({
    model: cfg.model,
    temperature: 0.1,
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: user },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("The model returned an empty response.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("Model returned invalid JSON.");
  }

  const validated = analysisSchema.safeParse(parsed);
  if (!validated.success) {
    throw new Error(
      "Model output did not match the expected schema. Try again or use a different PDF.",
    );
  }
  return validated.data;
}
