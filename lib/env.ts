/**
 * Server-only environment variable reader and validator.
 *
 * Why this exists: reading process.env in one place prevents secret keys from
 * leaking into browser bundles and ensures the server fails loudly if a
 * required variable is missing.
 */

export interface ServerEnv {
  geminiApiKey: string;
  servicePaused: boolean;
}

export function getServerEnv(): ServerEnv {
  // Guard against accidental execution in browser/client components.
  if (typeof window !== "undefined") {
    throw new Error(
      "Security error: getServerEnv() must only be called on the server."
    );
  }

  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiApiKey) {
    throw new Error(
      "Missing required environment variable: GEMINI_API_KEY. Add it to .env.local (local) or Vercel Environment Variables (production)."
    );
  }

  const servicePaused = process.env.SERVICE_PAUSED?.trim().toLowerCase() === "true";

  return {
    geminiApiKey,
    servicePaused,
  };
}
