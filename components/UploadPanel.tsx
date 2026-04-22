"use client";

import { useCallback, useState } from "react";
import { MAX_PDF_UPLOAD_BYTES } from "@/lib/constants";
import type { AnalysisResult } from "@/lib/schemas";
import { ResultsTable } from "./ResultsTable";

const maxMb = MAX_PDF_UPLOAD_BYTES / (1024 * 1024);

type ApiOk = AnalysisResult & {
  filename: string;
  pagesTextLength: number;
};

type ApiErr = { error: string };

export function UploadPanel() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ApiOk | null>(null);

  const run = useCallback(async (file: File) => {
    setBusy(true);
    setError(null);
    setData(null);

    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/analyze", { method: "POST", body });
      const json = (await res.json()) as ApiOk | ApiErr;

      if (!res.ok) {
        setError("error" in json ? json.error : "Request failed.");
        return;
      }

      if ("error" in json) {
        setError(json.error);
        return;
      }
      setData(json);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }, []);

  const onChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files?.[0];
    if (f) void run(f);
    e.target.value = "";
  };

  return (
    <div className="space-y-8">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-16 transition hover:border-slate-400 hover:bg-slate-50/80">
        <input
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={onChange}
          disabled={busy}
        />
        <span className="text-lg font-medium text-slate-800">
          {busy ? "Analyzing PDF…" : "Drop a lab PDF here or click to browse"}
        </span>
        <span className="mt-2 text-sm text-slate-500">
          PDF only, up to {maxMb} MB · text-based reports work best
        </span>
      </label>

      {error && (
        <div
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          role="alert"
        >
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Patient</h2>
            <dl className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Sex</dt>
                <dd className="font-medium capitalize">{data.patient.sex}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Age (years)</dt>
                <dd className="font-medium">
                  {data.patient.ageYears ?? "Not determined from report"}
                </dd>
              </div>
              {data.patient.dateOfBirthRaw && (
                <div>
                  <dt className="text-slate-500">Date of birth (report)</dt>
                  <dd className="font-medium">{data.patient.dateOfBirthRaw}</dd>
                </div>
              )}
              {data.patient.reportDateRaw && (
                <div>
                  <dt className="text-slate-500">Report / validation date</dt>
                  <dd className="font-medium">{data.patient.reportDateRaw}</dd>
                </div>
              )}
            </dl>
            <p className="mt-3 text-xs text-slate-500">
              Source file: {data.filename} · extracted text length:{" "}
              {data.pagesTextLength.toLocaleString()} chars
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              Biomarkers ({data.biomarkers.length})
            </h2>
            <ResultsTable rows={data.biomarkers} />
          </div>
        </div>
      )}
    </div>
  );
}
