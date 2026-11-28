/**
 * Typed API error definitions and safe response mapper.
 * Never expose raw upstream errors, stack traces, or model text to clients.
 */

export type ErrorCode =
  | "INVALID_IMAGE"
  | "UNRECOGNIZABLE"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "SERVICE_PAUSED"
  | "UPSTREAM_TIMEOUT";

export interface ErrorResponseBody {
  error: {
    code: ErrorCode;
    message: string;
  };
}

const CODE_TO_STATUS: Record<ErrorCode, number> = {
  INVALID_IMAGE: 400,
  UNRECOGNIZABLE: 422,
  RATE_LIMITED: 429,
  UPSTREAM_ERROR: 502,
  SERVICE_PAUSED: 503,
  UPSTREAM_TIMEOUT: 504,
};

export const FRIENDLY_MESSAGES: Record<ErrorCode, string> = {
  INVALID_IMAGE: "Please upload a valid JPEG, PNG, or WebP photo under 3 MB.",
  UNRECOGNIZABLE: "I couldn't tell what this is. Try a closer, well-lit photo.",
  RATE_LIMITED: "Busy right now, try again in a minute.",
  UPSTREAM_ERROR: "Something went wrong analyzing that photo. Please try again.",
  SERVICE_PAUSED: "Cyclefied is paused right now. Please check back later.",
  UPSTREAM_TIMEOUT: "That took too long. Please try again with a clearer photo.",
};

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly status: number;

  constructor(code: ErrorCode, message?: string) {
    super(message ?? FRIENDLY_MESSAGES[code]);
    this.name = "ApiError";
    this.code = code;
    this.status = CODE_TO_STATUS[code];
  }
}

export function mapErrorToResponse(error: unknown): {
  status: number;
  body: ErrorResponseBody;
} {
  if (error instanceof ApiError) {
    return {
      status: error.status,
      body: {
        error: {
          code: error.code,
          message: error.message,
        },
      },
    };
  }

  return {
    status: CODE_TO_STATUS.UPSTREAM_ERROR,
    body: {
      error: {
        code: "UPSTREAM_ERROR",
        message: FRIENDLY_MESSAGES.UPSTREAM_ERROR,
      },
    },
  };
}
