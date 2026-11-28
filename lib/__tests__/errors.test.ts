import { describe, expect, it } from "vitest";
import { ApiError, mapErrorToResponse, type ErrorCode } from "../errors";

describe("mapErrorToResponse", () => {
  const cases: Array<[ErrorCode, number]> = [
    ["INVALID_IMAGE", 400],
    ["UNRECOGNIZABLE", 422],
    ["RATE_LIMITED", 429],
    ["UPSTREAM_ERROR", 502],
    ["SERVICE_PAUSED", 503],
    ["UPSTREAM_TIMEOUT", 504],
  ];

  it.each(cases)("maps %s to HTTP %i", (code, expectedStatus) => {
    const res = mapErrorToResponse(new ApiError(code));
    expect(res.status).toBe(expectedStatus);
    expect(res.body.error.code).toBe(code);
    expect(res.body.error.message.length).toBeGreaterThan(0);
  });

  it("maps unknown errors to 502 UPSTREAM_ERROR without leaking internals", () => {
    const res = mapErrorToResponse(new Error("SECRET_KEY_12345 stack trace"));
    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe("UPSTREAM_ERROR");
    expect(res.body.error.message).not.toContain("SECRET_KEY_12345");
  });
});
