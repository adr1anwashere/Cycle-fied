import { describe, expect, it } from "vitest";
import { OUTCOME_META } from "../outcomes";
import { analyzeResultSchema, RECOMMENDATIONS } from "../schema";

const OUTCOME_FIXTURES = {
  repair: {
    item: "Floor lamp",
    condition: "Frayed cord, shade intact",
    recommendation: "repair",
    reason: "A cord replacement is cheap and the lamp is otherwise sound.",
    fallback: "donate",
    searchHint: "lamp repair",
    confidence: "high",
    recognizable: true,
  },
  donate: {
    item: "Winter jacket",
    condition: "Clean, zipper works",
    recommendation: "donate",
    reason: "It is still wearable and can keep someone warm.",
    fallback: "sell",
    searchHint: "clothing donation",
    confidence: "high",
    recognizable: true,
  },
  sell: {
    item: "Bluetooth headphones",
    condition: "Lightly used with case",
    recommendation: "sell",
    reason: "Working electronics hold resale value locally or online.",
    fallback: "donate",
    searchHint: "sell used electronics",
    confidence: "high",
    recognizable: true,
  },
  recycle: {
    item: "PET water bottle",
    condition: "Empty and crushed",
    recommendation: "recycle",
    reason: "Clear PET bottles are widely accepted for plastic recycling.",
    fallback: "trash",
    searchHint: "plastic recycling",
    confidence: "high",
    recognizable: true,
  },
  trash: {
    item: "Greasy pizza box",
    condition: "Soaked with oil",
    recommendation: "trash",
    reason: "Oil-soaked cardboard cannot be recycled in paper streams.",
    fallback: "recycle",
    searchHint: "waste disposal",
    confidence: "high",
    recognizable: true,
  },
} as const;

describe("OUTCOME_META and all five outcome fixtures", () => {
  it("defines label, color, and iconColor for every recommendation", () => {
    for (const outcome of RECOMMENDATIONS) {
      const meta = OUTCOME_META[outcome];
      expect(meta.label.length).toBeGreaterThan(0);
      expect(meta.colorVar).toContain("--outcome-");
      expect(meta.iconColor.length).toBeGreaterThan(0);
    }
  });

  it("validates fixture payloads for all five outcomes", () => {
    for (const outcome of RECOMMENDATIONS) {
      const parsed = analyzeResultSchema.safeParse(OUTCOME_FIXTURES[outcome]);
      expect(parsed.success).toBe(true);
    }
  });
});
