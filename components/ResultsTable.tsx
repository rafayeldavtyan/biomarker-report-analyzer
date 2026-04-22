"use client";

import type { BiomarkerResult } from "@/lib/schemas";

const badge: Record<BiomarkerResult["classification"], string> = {
  optimal:
    "bg-optimal-muted text-optimal ring-1 ring-optimal/30 border border-optimal/20",
  normal: "bg-blue-50 text-blue-800 ring-1 ring-blue-200 border border-blue-100",
  out_of_range: "bg-oor-muted text-oor ring-1 ring-oor/30 border border-oor/20",
};

const labels: Record<BiomarkerResult["classification"], string> = {
  optimal: "Optimal",
  normal: "Normal",
  out_of_range: "Out of range",
};

export function ResultsTable({ rows }: { rows: BiomarkerResult[] }) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        No biomarkers were parsed from this document.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-700">
            <th className="px-4 py-3 font-medium">Biomarker (English)</th>
            <th className="px-4 py-3 font-medium">Value</th>
            <th className="px-4 py-3 font-medium">Unit</th>
            <th className="px-4 py-3 font-medium">Ref. (from report)</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Rationale</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={`${index}-${row.standardizedName}-${row.rawName}`}
              className="border-b border-slate-100 last:border-0 align-top"
            >
              <td className="px-4 py-3">
                <div className="font-medium text-slate-900">
                  {row.standardizedName}
                </div>
                {row.rawName !== row.standardizedName && (
                  <div className="mt-0.5 text-xs text-slate-500">
                    Original: {row.rawName}
                  </div>
                )}
              </td>
              <td className="px-4 py-3 font-mono text-slate-800">
                {row.rawValue}
                {row.numericValue != null && (
                  <span className="ml-2 text-xs text-slate-500">
                    ({row.numericValue})
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-slate-700">{row.standardizedUnit}</td>
              <td className="max-w-[14rem] px-4 py-3 text-slate-600">
                {row.referenceRangeFromReport ?? "—"}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge[row.classification]}`}
                >
                  {labels[row.classification]}
                </span>
              </td>
              <td className="max-w-md px-4 py-3 text-slate-600">{row.rationale}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
