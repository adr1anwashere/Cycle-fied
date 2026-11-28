import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { ANALYZE_TIMEOUT_MS, GEMINI_MODEL, type AllowedImageMimeType } from "./config";
import { getServerEnv } from "./env";
import { ApiError } from "./errors";
import { SYSTEM_PROMPT } from "./prompt";
import {
  analyzeResultSchema,
  CONFIDENCES,
  RECOMMENDATIONS,
  type AnalyzeResult,
} from "./schema";

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    item: { type: Type.STRING },
    condition: { type: Type.STRING },
    recommendation: { type: Type.STRING, enum: [...RECOMMENDATIONS] },
    reason: { type: Type.STRING },
    fallback: { type: Type.STRING, enum: [...RECOMMENDATIONS] },
    searchHint: { type: Type.STRING },
    confidence: { type: Type.STRING, enum: [...CONFIDENCES] },
    recognizable: { type: Type.BOOLEAN },
  },
  required: [
    "item",
    "condition",
    "recommendation",
    "reason",
    "fallback",
    "searchHint",
    "confidence",
    "recognizable",
  ],
};

export type ModelCaller = (
  bytes: Uint8Array,
  mimeType: AllowedImageMimeType,
  signal: AbortSignal
) => Promise<string>;

async function callGeminiModel(
  bytes: Uint8Array,
  mimeType: AllowedImageMimeType,
  signal: AbortSignal
): Promise<string> {
  const { geminiApiKey } = getServerEnv();
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });
  const base64Data = Buffer.from(bytes).toString("base64");

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
      {
        text: "Analyze this item and return the JSON recommendation.",
      },
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      abortSignal: signal,
    },
  });

  return response.text ?? "";
}

function isRateLimitError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const record = error as Record<string, unknown>;
  if (record.status === 429) return true;
  const message = typeof record.message === "string" ? record.message : "";
  return message.includes("429") || message.includes("RESOURCE_EXHAUSTED");
}

function isAbortError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const record = error as Record<string, unknown>;
  return record.name === "AbortError";
}

function parseModelJson(rawText: string): AnalyzeResult | null {
  try {
    const json: unknown = JSON.parse(rawText);
    const parsed = analyzeResultSchema.safeParse(json);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export interface AnalyzeImageOptions {
  caller?: ModelCaller;
  timeoutMs?: number;
}

/**
 * Analyzes an image with Gemini Vision, validates output with Zod,
 * retries once on malformed/invalid output, and throws typed ApiErrors.
 */
export async function analyzeImage(
  bytes: Uint8Array,
  mimeType: AllowedImageMimeType,
  options: AnalyzeImageOptions = {}
): Promise<AnalyzeResult> {
  if (typeof window !== "undefined") {
    throw new Error("Security error: analyzeImage() must only run on the server.");
  }

  const caller = options.caller ?? callGeminiModel;
  const timeoutMs = options.timeoutMs ?? ANALYZE_TIMEOUT_MS;
  const maxAttempts = 2; // Initial attempt + 1 retry on invalid model output

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const rawText = await caller(bytes, mimeType, controller.signal);
      const parsed = parseModelJson(rawText);

      if (parsed) {
        if (!parsed.recognizable) {
          throw new ApiError("UNRECOGNIZABLE");
        }
        return parsed;
      }

      if (attempt === maxAttempts) {
        throw new ApiError("UPSTREAM_ERROR");
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (isAbortError(error) || controller.signal.aborted) {
        throw new ApiError("UPSTREAM_TIMEOUT");
      }
      if (isRateLimitError(error)) {
        throw new ApiError("RATE_LIMITED");
      }
      throw new ApiError("UPSTREAM_ERROR");
    } finally {
      clearTimeout(timer);
    }
  }

  throw new ApiError("UPSTREAM_ERROR");
}
