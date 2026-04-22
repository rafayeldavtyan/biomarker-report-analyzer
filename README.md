# Lab report analyzer

Next.js app that accepts a laboratory PDF, extracts text with `pdf-parse`, then calls **Groq** (OpenAI-compatible API, free tier) or **OpenAI** for extraction:

- Detect patient **sex**, **date of birth**, and **report dates**, and derive **age**
- List **biomarkers** with values and reference intervals from the document
- **Standardize** names and units to English
- Classify each analyte as **optimal**, **normal**, or **out of range** using age/sex-aware reasoning (with the lab’s printed intervals plus guideline-style targets where applicable)

## Run locally

```bash
npm install
cp .env.example .env.local
# Add GROQ_API_KEY (recommended) or OPENAI_API_KEY to .env.local

npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Upload a PDF or open `/challenge.pdf` (a small valid PDF in `public/` for smoke tests; replace it with your real lab PDF for a meaningful extraction demo).

**Docker:** multi-stage `Dockerfile` and `docker-compose.yml` are in the repo root. Full run instructions, a **submission summary**, and the **cloud resources** answer are in **[CHALLENGE_SUBMISSION.md](./CHALLENGE_SUBMISSION.md)**.

## Task coverage (for reviewers)

| Requirement | Where it is met |
|-------------|-----------------|
| Web upload of a lab PDF | `components/UploadPanel.tsx` → `POST /api/analyze` |
| Extract biomarkers from report text | `lib/extractPdfText.ts` + `lib/analyzeLabText.ts` (model extracts structured rows) |
| English names & units | System prompt rule 4; table shows `standardizedName` / `standardizedUnit` |
| Classify optimal / normal / out of range using age & sex | Prompt rules 1–2, 6; badges in `components/ResultsTable.tsx` |
| AI as part of the solution | Groq or OpenAI chat + JSON mode in `lib/analyzeLabText.ts` (`lib/llmEnv.ts`) |
| Edge cases: empty file, oversize, non-PDF header, unreadable PDF, missing API key, model/JSON errors | `app/api/analyze/route.ts`, `lib/extractPdfText.ts`, `lib/analyzeLabText.ts` |

## Suggested AWS deployment (not implemented here)

| Concern | AWS choice | Notes |
|--------|------------|--------|
| App hosting | **AWS App Runner** or **ECS Fargate** behind **Application Load Balancer** | Container image from CI; simple ops on App Runner; ECS for finer control. **Amplify Hosting** is an alternative if you prefer managed Next.js builds. |
| File uploads | Keep uploads **in-memory** for small PDFs (current API); for larger files use **S3** presigned PUT from the browser, then pass an S3 key to a worker. | Avoid persisting PHI in logs; encrypt buckets (SSE-S3 or KMS). |
| Secrets | **AWS Secrets Manager** or **SSM Parameter Store** | Store `GROQ_API_KEY` or `OPENAI_API_KEY`; inject at runtime. |
| AI calls | **Groq** or **OpenAI** (or Azure OpenAI) over HTTPS | Optionally **VPC endpoints** / egress controls if policy requires. |
| Observability | **CloudWatch** Logs + metrics, optional **X-Ray** | Trace `/api/analyze` latency and errors. |
| Compliance | **KMS**, bucket policies, IAM least privilege | If handling real PHI, add BAA-covered services and a documented data flow. |

For a minimal serverless sketch: **API Gateway + Lambda** (with `pdf-parse` in a Lambda layer or container image) invoking OpenAI; static assets on **S3 + CloudFront**.

## Limits

- PDFs must contain extractable text (scanned images need OCR first).
- Results are assistant-generated interpretations for assessment purposes, not medical advice.
