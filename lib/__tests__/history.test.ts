import { describe, expect, it } from "vitest";
import {
  computeDonutSegments,
  createEmptyHistory,
  getSteeredAwayPercent,
  MAX_RECENT_ENTRIES,
  parseHistoryJson,
  recordScan,
} from "../history";

describe("history logic", () => {
  it("raises scanned only for trash", () => {
    const empty = createEmptyHistory();
    const next = recordScan(empty, "greasy box", "trash", "2026-11-28T00:00:00Z");
    expect(next.scanned).toBe(1);
    expect(next.kept).toBe(0);
    expect(next.recent).toHaveLength(0);
    expect(next.byOutcome).toEqual({ repair: 0, donate: 0, sell: 0, recycle: 0 });
  });

  it("raises scanned, kept, outcome count, and recent for kept-out outcomes", () => {
    let state = createEmptyHistory();
    state = recordScan(state, "lamp", "repair", "2026-11-28T00:00:00Z");
    state = recordScan(state, "jacket", "donate", "2026-11-28T00:01:00Z");
    state = recordScan(state, "pizza box", "trash", "2026-11-28T00:02:00Z");

    expect(state.scanned).toBe(3);
    expect(state.kept).toBe(2);
    expect(state.byOutcome).toEqual({ repair: 1, donate: 1, sell: 0, recycle: 0 });
    expect(state.recent.map((r) => r.item)).toEqual(["jacket", "lamp"]);
    expect(getSteeredAwayPercent(state)).toBe(67);
  });

  it("caps recent entries at 50 and drops the oldest", () => {
    let state = createEmptyHistory();
    for (let i = 1; i <= 55; i++) {
      state = recordScan(state, `item-${i}`, "recycle", `2026-11-28T00:00:${i}Z`);
    }
    expect(state.kept).toBe(55);
    expect(state.recent).toHaveLength(MAX_RECENT_ENTRIES);
    expect(state.recent[0]?.item).toBe("item-55");
    expect(state.recent[49]?.item).toBe("item-6");
  });

  it("recovers cleanly from corrupted storage JSON", () => {
    expect(parseHistoryJson("{broken json")).toEqual(createEmptyHistory());
    expect(parseHistoryJson(JSON.stringify({ v: 1, scanned: 5 }))).toEqual(
      createEmptyHistory()
    );
    expect(
      parseHistoryJson(JSON.stringify({ v: 2, scanned: -1, kept: 0, byOutcome: {}, recent: [] }))
    ).toEqual(createEmptyHistory());
  });

  it("computes donut segments for 0, 1, and multiple outcomes", () => {
    const circumference = 2 * Math.PI * 76;
    expect(
      computeDonutSegments({ repair: 0, donate: 0, sell: 0, recycle: 0 }, circumference)
    ).toEqual([]);

    const single = computeDonutSegments(
      { repair: 3, donate: 0, sell: 0, recycle: 0 },
      circumference
    );
    expect(single).toHaveLength(1);
    expect(single[0]?.length).toBeCloseTo(circumference, 5);

    const multi = computeDonutSegments(
      { repair: 1, donate: 2, sell: 1, recycle: 4 },
      circumference,
      4
    );
    expect(multi).toHaveLength(4);
    const totalLength = multi.reduce((sum, seg) => sum + seg.length, 0);
    expect(totalLength).toBeCloseTo(circumference - 16, 5);
  });
});
