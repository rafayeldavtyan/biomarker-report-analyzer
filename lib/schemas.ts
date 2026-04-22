import { z } from "zod";

export const patientSchema = z.object({
  sex: z.enum(["male", "female", "unknown"]),
  ageYears: z.number().nullable(),
  dateOfBirthRaw: z.string().optional(),
  reportDateRaw: z.string().optional(),
});

export const biomarkerSchema = z.object({
  rawName: z.string(),
  standardizedName: z.string(),
  rawValue: z.string(),
  numericValue: z.number().nullable(),
  standardizedUnit: z.string(),
  referenceRangeFromReport: z.string().optional(),
  classification: z.enum(["optimal", "normal", "out_of_range"]),
  rationale: z.string(),
});

export const analysisSchema = z.object({
  patient: patientSchema,
  biomarkers: z.array(biomarkerSchema),
});

export type BiomarkerResult = z.infer<typeof biomarkerSchema>;
export type AnalysisResult = z.infer<typeof analysisSchema>;
