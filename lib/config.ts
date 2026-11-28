/**
 * Central configuration constants for Cyclefied.
 *
 * Why this exists: keeping the Gemini model name and upload limits in one
 * place makes swapping free-tier models or tuning limits a one-line edit.
 */

export const GEMINI_MODEL = "gemini-3.5-flash-lite";

// Vercel Hobby allows up to 4.5 MB request bodies; we cap at 3 MB after client resize.
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const ANALYZE_TIMEOUT_MS = 25_000;
