import type { Recommendation } from "./schema";

/**
 * Local-only impact counter and recap history (v2).
 * Stores zero photos and zero personal data — only item names, outcomes, and timestamps.
 */

export const HISTORY_STORAGE_KEY = "cyclefied_history_v2";
export const MAX_RECENT_ENTRIES = 50;

export const KEPT_OUTCOMES = ["repair", "donate", "sell", "recycle"] as const;
export type KeptOutcome = (typeof KEPT_OUTCOMES)[number];

export interface RecentEntry {
  item: string;
  outcome: KeptOutcome;
  at: string;
}

export interface HistoryState {
  v: 2;
  scanned: number;
  kept: number;
  byOutcome: Record<KeptOutcome, number>;
  recent: RecentEntry[];
}

export function createEmptyHistory(): HistoryState {
  return {
    v: 2,
    scanned: 0,
    kept: 0,
    byOutcome: {
      repair: 0,
      donate: 0,
      sell: 0,
      recycle: 0,
    },
    recent: [],
  };
}

function sanitizeItemName(raw: string): string {
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  return (cleaned || "Item").slice(0, 60);
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isKeptOutcome(value: unknown): value is KeptOutcome {
  return (
    typeof value === "string" &&
    (KEPT_OUTCOMES as readonly string[]).includes(value)
  );
}

/**
 * Validates parsed JSON from localStorage; returns a clean empty state if corrupted.
 */
export function parseHistoryJson(raw: string | null): HistoryState {
  if (!raw) return createEmptyHistory();

  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return createEmptyHistory();

    const obj = data as Record<string, unknown>;
    if (obj.v !== 2) return createEmptyHistory();
    if (!isNonNegativeInt(obj.scanned) || !isNonNegativeInt(obj.kept)) {
      return createEmptyHistory();
    }

    const byOutcomeRaw = obj.byOutcome;
    if (!byOutcomeRaw || typeof byOutcomeRaw !== "object") {
      return createEmptyHistory();
    }
    const outcomesObj = byOutcomeRaw as Record<string, unknown>;
    for (const key of KEPT_OUTCOMES) {
      if (!isNonNegativeInt(outcomesObj[key])) {
        return createEmptyHistory();
      }
    }

    if (!Array.isArray(obj.recent)) return createEmptyHistory();

    const cleanRecent: RecentEntry[] = [];
    for (const entry of obj.recent.slice(0, MAX_RECENT_ENTRIES)) {
      if (!entry || typeof entry !== "object") continue;
      const rec = entry as Record<string, unknown>;
      if (
        typeof rec.item === "string" &&
        isKeptOutcome(rec.outcome) &&
        typeof rec.at === "string"
      ) {
        cleanRecent.push({
          item: sanitizeItemName(rec.item),
          outcome: rec.outcome,
          at: rec.at,
        });
      }
    }

    return {
      v: 2,
      scanned: obj.scanned,
      kept: obj.kept,
      byOutcome: {
        repair: outcomesObj.repair as number,
        donate: outcomesObj.donate as number,
        sell: outcomesObj.sell as number,
        recycle: outcomesObj.recycle as number,
      },
      recent: cleanRecent,
    };
  } catch {
    return createEmptyHistory();
  }
}

/**
 * Pure state transition after a successful, recognizable scan.
 * Trash raises `scanned` only; the four kept-out outcomes also raise `kept`,
 * `byOutcome[outcome]`, and prepend to `recent` (capped at 50).
 */
export function recordScan(
  history: HistoryState,
  item: string,
  recommendation: Recommendation,
  nowIso: string = new Date().toISOString()
): HistoryState {
  if (recommendation === "trash") {
    return {
      ...history,
      scanned: history.scanned + 1,
    };
  }

  const nextRecent: RecentEntry[] = [
    {
      item: sanitizeItemName(item),
      outcome: recommendation,
      at: nowIso,
    },
    ...history.recent,
  ].slice(0, MAX_RECENT_ENTRIES);

  return {
    v: 2,
    scanned: history.scanned + 1,
    kept: history.kept + 1,
    byOutcome: {
      ...history.byOutcome,
      [recommendation]: history.byOutcome[recommendation] + 1,
    },
    recent: nextRecent,
  };
}

export function getSteeredAwayPercent(history: HistoryState): number {
  if (history.scanned === 0) return 0;
  return Math.round((history.kept / history.scanned) * 100);
}

export interface DonutSegment {
  outcome: KeptOutcome;
  count: number;
  length: number;
  offset: number;
}

/**
 * Computes inline SVG stroke-dasharray segment lengths and offsets.
 * Uses a 4px visual gap when more than one outcome has items.
 */
export function computeDonutSegments(
  byOutcome: Record<KeptOutcome, number>,
  circumference: number,
  gapPx: number = 4
): DonutSegment[] {
  const active = KEPT_OUTCOMES.filter((outcome) => byOutcome[outcome] > 0);
  if (active.length === 0) return [];

  const total = active.reduce((sum, outcome) => sum + byOutcome[outcome], 0);
  const totalGap = active.length > 1 ? active.length * gapPx : 0;
  const usableCircumference = Math.max(0, circumference - totalGap);

  let cursor = 0;
  return active.map((outcome) => {
    const count = byOutcome[outcome];
    const length = (count / total) * usableCircumference;
    const segment: DonutSegment = {
      outcome,
      count,
      length,
      offset: -cursor,
    };
    cursor += length + (active.length > 1 ? gapPx : 0);
    return segment;
  });
}

// In-memory fallback for environments where localStorage is blocked (e.g. private mode).
const SERVER_SNAPSHOT: HistoryState = createEmptyHistory();
let currentSnapshot: HistoryState = SERVER_SNAPSHOT;
let snapshotLoaded = false;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeHistory(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getServerHistorySnapshot(): HistoryState {
  return SERVER_SNAPSHOT;
}

export function getHistorySnapshot(): HistoryState {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }
  if (!snapshotLoaded) {
    snapshotLoaded = true;
    currentSnapshot = loadHistory();
  }
  return currentSnapshot;
}

export function loadHistory(): HistoryState {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    const parsed = parseHistoryJson(raw);
    currentSnapshot = parsed;
    return parsed;
  } catch {
    return currentSnapshot;
  }
}

export function saveHistory(history: HistoryState): void {
  currentSnapshot = history;
  snapshotLoaded = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Storage blocked (private mode or quota full); in-memory fallback remains active.
    }
  }
  notifyListeners();
}

export function clearHistory(): HistoryState {
  const empty = createEmptyHistory();
  currentSnapshot = empty;
  snapshotLoaded = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors in private mode.
    }
  }
  notifyListeners();
  return empty;
}
