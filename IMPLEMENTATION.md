# Lab data challenge — submission notes

This document summarizes what the project implements and answers the brief’s deployment question. A **Docker** setup is included as a bonus (see below).

## What we built

- **Next.js 14** (App Router) web UI on `/` where the user uploads a **PDF** laboratory report.
- **Text extraction** with `pdf-parse` (`lib/extractPdfText.ts`) so the pipeline works on text-based PDFs (scanned images would need OCR first).
- **Structured analysis** via an LLM (**Groq** preferred, **OpenAI** fallback) using the OpenAI-compatible Chat Completions API and JSON mode (`lib/analyzeLabText.ts`, `lib/llmEnv.ts`).
- **Outputs** aligned to the brief:
  - Patient **sex**, optional raw dates, **age in years** when computable from the report.
  - A table of **biomarkers** with original name, **English standardized name**, value, **standardized unit**, reference range from the report, **classification** (`optimal` | `normal` | `out_of_range`), and a short **rationale** tied to age/sex and intervals (`components/ResultsTable.tsx`, `components/UploadPanel.tsx`).
- **API** `POST /api/analyze` with validation: size limit, PDF header check, empty file, extract errors, schema validation of model JSON (`app/api/analyze/route.ts`, `lib/constants.ts`, `lib/isLikelyPdfBuffer.ts`).
- **Sample PDF** at `public/challenge.pdf` for quick smoke tests (replace with a real lab PDF for a meaningful demo).

## Which cloud resources we would use (deployment not required)

We would run this as a **containerized Node/Next workload** in the cloud, keep **secrets** out of the image, and send PDF bytes to the app only over TLS. A practical AWS-oriented layout:

| Layer | Resource | Role |
|--------|------------|------|
| **Compute** | **Amazon ECS on Fargate** (or **AWS App Runner**) | Runs the Docker image built from this repo; scales on CPU/memory; no SSH servers to patch. **App Runner** is simpler if we accept less networking control. |
| **Ingress** | **Application Load Balancer** (with **ACM** TLS certificate) | HTTPS termination, health checks, optional WAF in front for upload abuse protection. |
| **Images** | **Amazon ECR** | Store versioned container images; CI pushes on merge to main. |
| **Secrets** | **AWS Secrets Manager** (or **SSM Parameter Store** `SecureString`) | Inject `GROQ_API_KEY` / `OPENAI_API_KEY` into the task as environment variables at runtime, not in the Dockerfile. |
| **Uploads (scale-up path)** | **S3** + **presigned PUT** | For larger PDFs or audit retention: browser uploads to S3, API receives only the object key and reads in-VPC or via IAM-scoped access; encrypt bucket with **SSE-KMS**. |
| **Observability** | **CloudWatch** Logs + metrics; optional **X-Ray** | Request latency for `/api/analyze`, error rates, and LLM failures. |
| **CI/CD** | **GitHub Actions** (or **CodePipeline**) | Lint, test, `docker build`, push to ECR, deploy to ECS/App Runner. |
| **Static edge (optional)** | **CloudFront** in front of ALB | Cache static assets; same origin for API if we keep a single host. |

**Serverless alternative:** **API Gateway + Lambda** (container image ~10 MB limit handled by slim images or Lambda layers) for the analyze step, **S3** for optional file staging, **CloudFront** for static UI if the UI is exported separately. The current app is a monolithic Next server, so **ECS/App Runner** matches the codebase with minimal rework.

**Compliance note:** Real PHI would require a documented data flow, encryption in transit and at rest, access logging, and appropriate vendor agreements (e.g. BAA where applicable)—outside the scope of this sample repo but central to production design.

## Docker (bonus)

Build and run the production image locally (requires a Groq or OpenAI key in the environment):

```bash
docker build -t lab-report-analyzer .
docker run --rm -p 3000:3000 \
  -e GROQ_API_KEY="gsk_..." \
  lab-report-analyzer
```

Or with Compose (reads variables from your shell):

```bash
export GROQ_API_KEY="gsk_..."
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000).

The image uses Next.js **`output: "standalone"`** for a smaller runtime footprint. See `Dockerfile`, `.dockerignore`, and `docker-compose.yml` in the repo root.
