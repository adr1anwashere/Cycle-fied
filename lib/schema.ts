import { z } from "zod";

/**
 * Single source of truth for the /api/analyze response shape.
 * All TypeScript types for analysis results are derived from this schema.
 */

export const RECOMMENDATIONS = [
  "repair",
  "donate",
  "sell",
  "recycle",
  "trash",
] as const;

export const CONFIDENCES = ["high", "medium", "low"] as const;

export type Recommendation = (typeof RECOMMENDATIONS)[number];
export type Confidence = (typeof CONFIDENCES)[number];

/**
 * Strips ASCII control characters (including newlines/tabs) and trims whitespace
 * so model text is safe, single-line plain text.
 */
function sanitizePlainText(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}

function boundedText(maxLength: number, fieldName: string) {
  return z
    .string()
    .transform(sanitizePlainText)
    .pipe(
      z
        .string()
        .min(1, `${fieldName} cannot be empty`)
        .max(maxLength, `${fieldName} must be at most ${maxLength} characters`)
    );
}

export const analyzeResultSchema = z
  .object({
    item: boundedText(60, "item"),
    condition: boundedText(120, "condition"),
    recommendation: z.enum(RECOMMENDATIONS),
    reason: boundedText(260, "reason"),
    fallback: z.enum(RECOMMENDATIONS),
    searchHint: boundedText(60, "searchHint"),
    confidence: z.enum(CONFIDENCES),
    recognizable: z.boolean(),
  })
  .refine((data) => data.fallback !== data.recommendation, {
    message: "fallback must differ from recommendation",
    path: ["fallback"],
  });

export type AnalyzeResult = z.infer<typeof analyzeResultSchema>;
