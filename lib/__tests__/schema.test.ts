import { describe, expect, it } from "vitest";
import { analyzeResultSchema } from "../schema";

const VALID_RESULT = {
  item: "floor lamp",
  condition: "frayed cord, shade intact",
  recommendation: "repair",
  reason: "A cord replacement is cheap and the lamp is otherwise sound.",
  fallback: "donate",
  searchHint: "lamp repair",
  confidence: "high",
  recognizable: true,
} as const;

describe("analyzeResultSchema", () => {
  it("accepts a valid analysis result", () => {
    const parsed = analyzeResultSchema.safeParse(VALID_RESULT);
    expect(parsed.success).toBe(true);
  });

  it("strips control characters and normalizes whitespace", () => {
    const parsed = analyzeResultSchema.parse({
      ...VALID_RESULT,
      item: "floor\n\tlamp\u0000",
    });
    expect(parsed.item).toBe("floor lamp");
  });

  it("rejects when fallback equals recommendation", () => {
    const parsed = analyzeResultSchema.safeParse({
      ...VALID_RESULT,
      fallback: "repair",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects fields exceeding length limits", () => {
    const parsed = analyzeResultSchema.safeParse({
      ...VALID_RESULT,
      item: "a".repeat(61),
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects unknown recommendation values", () => {
    const parsed = analyzeResultSchema.safeParse({
      ...VALID_RESULT,
      recommendation: "burn",
    });
    expect(parsed.success).toBe(false);
  });
});
