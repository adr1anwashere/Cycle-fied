import { describe, expect, it } from "vitest";
import { getActionLink } from "../mapLinks";

describe("getActionLink", () => {
  it("returns Maps donation search for donate", () => {
    const link = getActionLink("donate", "winter coat", "clothing donation");
    expect(link).toEqual({
      label: "Find donation centers near me",
      url: "https://www.google.com/maps/search/?api=1&query=charity%20thrift%20store%20donation%20drop-off%20near%20me",
    });
  });

  it("returns Maps repair search using searchHint for repair", () => {
    const link = getActionLink("repair", "floor lamp", "lamp repair");
    expect(link).toEqual({
      label: "Find repair places near me",
      url: "https://www.google.com/maps/search/?api=1&query=lamp%20repair%20near%20me",
    });
  });

  it("returns Maps recycling drop-off search for recycle", () => {
    const link = getActionLink("recycle", "plastic bottle", "plastic recycling");
    expect(link).toEqual({
      label: "Find recycling drop-off near me",
      url: "https://www.google.com/maps/search/?api=1&query=recycling%20drop-off%20near%20me",
    });
  });

  it("returns web search for sell", () => {
    const link = getActionLink("sell", "wireless headphones", "sell electronics");
    expect(link).toEqual({
      label: "Find where to sell this",
      url: "https://www.google.com/search?q=where%20to%20sell%20used%20wireless%20headphones",
    });
  });

  it("returns null for trash", () => {
    expect(getActionLink("trash", "greasy pizza box", "waste")).toBeNull();
  });

  it("URL-encodes hostile characters in repair searchHint and sell item", () => {
    const hostile = `"lamp" & #1?=test 🔥`;
    const repairLink = getActionLink("repair", "lamp", hostile);
    const repairQuery = repairLink?.url.split("&query=")[1] ?? "";
    expect(repairQuery).not.toContain("#");
    expect(repairQuery).not.toContain("&");
    expect(repairQuery).not.toContain('"');
    expect(repairQuery).toContain("%26");

    const sellLink = getActionLink("sell", hostile, "sell");
    expect(sellLink?.url).toContain("https://www.google.com/search?q=");
    expect(sellLink?.url).not.toContain("#");
    expect(sellLink?.url).not.toContain("&");
    expect(sellLink?.url).not.toContain('"');
  });
});
