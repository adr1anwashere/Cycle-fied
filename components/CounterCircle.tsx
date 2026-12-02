"use client";

import { useEffect, useRef, useState } from "react";

interface CounterCircleProps {
  kept: number;
  onClick: () => void;
  /** Ring border color: teal on Home, navy on green descent screens (ui-upgrade-v2.md §6 Phase 4). */
  ringTone?: "brand" | "ink";
}

export function CounterCircle({
  kept,
  onClick,
  ringTone = "brand",
}: CounterCircleProps) {
  const prevKeptRef = useRef(kept);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (kept > prevKeptRef.current) {
      setPulsing(true);
      const timer = setTimeout(() => setPulsing(false), 320);
      prevKeptRef.current = kept;
      return () => clearTimeout(timer);
    }
    prevKeptRef.current = kept;
  }, [kept]);

  const displayValue = kept > 99 ? "99+" : String(kept);
  const label = `${kept} ${kept === 1 ? "item" : "items"} kept out of the trash. Open recap`;

  const ringClass =
    ringTone === "ink"
      ? "border-[var(--ink)]"
      : "border-[var(--brand-ring)]";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] ${ringClass} bg-[var(--surface)] text-[18px] font-extrabold text-[var(--ink)] transition active:scale-95 ${
        pulsing ? "counter-pulse" : ""
      }`}
    >
      {displayValue}
    </button>
  );
}
