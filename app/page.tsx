import { UploadPanel } from "@/components/UploadPanel";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-10">
        <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
          Lab data challenge
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Biomarker report analyzer
        </h1>

        <p className="mt-3 max-w-2xl text-lg text-slate-600">
          Upload a laboratory PDF. The app extracts analytes, standardizes names and
          units to English, and labels each result as{" "}
          <span className="font-semibold text-teal-700">optimal</span>,{" "}
          <span className="font-semibold text-blue-700">normal</span>, or{" "}
          <span className="font-semibold text-red-700">out of range</span>{" "}
          using the patient&apos;s age and sex when available in the document.
        </p>
      </header>

      <UploadPanel />
    </main>
  );
}
