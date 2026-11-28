import type { Recommendation } from "./schema";

/**
 * Single source of truth mapping each recommendation outcome to its display
 * label, background color token, and accessible foreground icon color.
 */

export interface OutcomeMeta {
  label: string;
  colorVar: string;
  iconColor: string;
}

export const OUTCOME_META: Record<Recommendation, OutcomeMeta> = {
  repair: {
    label: "Repair",
    colorVar: "var(--outcome-repair)",
    iconColor: "#FFFFFF",
  },
  donate: {
    label: "Donate",
    colorVar: "var(--outcome-donate)",
    iconColor: "#FFFFFF",
  },
  sell: {
    label: "Sell",
    colorVar: "var(--outcome-sell)",
    iconColor: "var(--ink)",
  },
  recycle: {
    label: "Recycle",
    colorVar: "var(--outcome-recycle)",
    iconColor: "var(--ink)",
  },
  trash: {
    label: "Trash",
    colorVar: "var(--outcome-trash)",
    iconColor: "var(--ink)",
  },
};
