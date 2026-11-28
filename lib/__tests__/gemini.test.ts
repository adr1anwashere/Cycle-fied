import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../errors";
import { analyzeImage } from "../gemini";

const SAMPLE_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);

const VALID_JSON = JSON.stringify({
  item: "ceramic mug",
  condition: "chipped rim",
  recommendation: "recycle",
  reason: "A chipped ceramic mug is unsafe for hot drinks and can be recycled.",
  fallback: "trash",
  searchHint: "ceramic recycling",
  confidence: "high",
  recognizable: true,
});

describe("analyzeImage", () => {
  it("returns validated result on first valid response", async () => {
    const caller = vi.fn().mockResolvedValueOnce(VALID_JSON);
    const result = await analyzeImage(SAMPLE_BYTES, "image/jpeg", { caller });
    expect(result.item).toBe("ceramic mug");
    expect(caller).toHaveBeenCalledTimes(1);
  });

  it("retries once on malformed JSON and succeeds on second valid attempt", async () => {
    const caller = vi
      .fn()
      .mockResolvedValueOnce("not valid json {")
      .mockResolvedValueOnce(VALID_JSON);

    const result = await analyzeImage(SAMPLE_BYTES, "image/jpeg", { caller });
    expect(result.recommendation).toBe("recycle");
    expect(caller).toHaveBeenCalledTimes(2);
  });

  it("throws 502 UPSTREAM_ERROR after two malformed outputs", async () => {
    const caller = vi.fn().mockResolvedValue("still broken");
    await expect(
      analyzeImage(SAMPLE_BYTES, "image/jpeg", { caller })
    ).rejects.toMatchObject({ code: "UPSTREAM_ERROR", status: 502 });
    expect(caller).toHaveBeenCalledTimes(2);
  });

  it("throws 422 UNRECOGNIZABLE when recognizable is false", async () => {
    const caller = vi.fn().mockResolvedValueOnce(
      JSON.stringify({
        item: "blurry shape",
        condition: "unclear",
        recommendation: "trash",
        reason: "Cannot identify the object clearly.",
        fallback: "recycle",
        searchHint: "recycling",
        confidence: "low",
        recognizable: false,
      })
    );

    await expect(
      analyzeImage(SAMPLE_BYTES, "image/jpeg", { caller })
    ).rejects.toMatchObject({ code: "UNRECOGNIZABLE", status: 422 });
  });

  it("maps upstream 429 error to 429 RATE_LIMITED", async () => {
    const caller = vi
      .fn()
      .mockRejectedValueOnce(Object.assign(new Error("429 RESOURCE_EXHAUSTED"), { status: 429 }));

    await expect(
      analyzeImage(SAMPLE_BYTES, "image/jpeg", { caller })
    ).rejects.toMatchObject({ code: "RATE_LIMITED", status: 429 });
  });

  it("maps timeout/abort to 504 UPSTREAM_TIMEOUT", async () => {
    const caller = vi.fn().mockImplementation(
      (_bytes, _mime, signal: AbortSignal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => {
            reject(Object.assign(new Error("Aborted"), { name: "AbortError" }));
          });
        })
    );

    await expect(
      analyzeImage(SAMPLE_BYTES, "image/jpeg", { caller, timeoutMs: 20 })
    ).rejects.toBeInstanceOf(ApiError);
  });
});
