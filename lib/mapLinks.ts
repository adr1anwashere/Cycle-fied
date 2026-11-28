import type { Recommendation } from "./schema";

export interface ActionLink {
  label: string;
  url: string;
}

const MAPS_BASE = "https://www.google.com/maps/search/?api=1&query=";
const WEB_SEARCH_BASE = "https://www.google.com/search?q=";

function cleanQueryPart(value: string, fallback: string): string {
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  return cleaned.length > 0 ? cleaned : fallback;
}

/**
 * Builds a safe, URL-encoded search link for the recommended action,
 * or returns null when recommendation is "trash".
 */
export function getActionLink(
  recommendation: Recommendation,
  item: string,
  searchHint: string
): ActionLink | null {
  switch (recommendation) {
    case "donate":
      return {
        label: "Find donation centers near me",
        url: `${MAPS_BASE}${encodeURIComponent("charity thrift store donation drop-off near me")}`,
      };
    case "repair": {
      const hint = cleanQueryPart(searchHint, "repair shop");
      return {
        label: "Find repair places near me",
        url: `${MAPS_BASE}${encodeURIComponent(`${hint} near me`)}`,
      };
    }
    case "recycle":
      return {
        label: "Find recycling drop-off near me",
        url: `${MAPS_BASE}${encodeURIComponent("recycling drop-off near me")}`,
      };
    case "sell": {
      const cleanItem = cleanQueryPart(item, "used item");
      return {
        label: "Find where to sell this",
        url: `${WEB_SEARCH_BASE}${encodeURIComponent(`where to sell used ${cleanItem}`)}`,
      };
    }
    case "trash":
      return null;
  }
}
