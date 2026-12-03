"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "@/components/Icons";

interface CounterCircleProps {
  kept: number;
  onClick: () => void;
  /** Ring border color: teal on Home, navy on green descent screens (ui-upgrade-v2.md §6 Phase 4). */
  ringTone?: "brand" | "ink";
}

/**
 * 48 px impact counter with a subtle chevron cue.
 * Hovering on desktop or tapping once on touch/mobile reveals a 2-option menu:
 * 1) Your impact (opens recap)  2) About & privacy (/about).
 */
export function CounterCircle({
  kept,
  onClick,
  ringTone = "brand",
}: CounterCircleProps) {
  const prevKeptRef = useRef(kept);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pulsing, setPulsing] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (kept > prevKeptRef.current) {
      setPulsing(true);
      const timer = setTimeout(() => setPulsing(false), 320);
      prevKeptRef.current = kept;
      return () => clearTimeout(timer);
    }
    prevKeptRef.current = kept;
  }, [kept]);

  // Close on outside click/tap or Escape
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const displayValue = kept > 99 ? "99+" : String(kept);
  const label = `${kept} ${kept === 1 ? "item" : "items"} kept out of the trash. Open menu`;
  const ringClass =
    ringTone === "ink"
      ? "border-[var(--ink)]"
      : "border-[var(--brand-ring)]";

  function handleMouseEnter() {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover)").matches
    ) {
      setOpen(true);
    }
  }

  function handleMouseLeave() {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover)").matches
    ) {
      setOpen(false);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex min-h-[48px] items-center gap-1 rounded-full pr-1 transition active:scale-95"
      >
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] ${ringClass} bg-[var(--surface)] text-[18px] font-extrabold text-[var(--ink)] ${
            pulsing ? "counter-pulse" : ""
          }`}
        >
          {displayValue}
        </span>
        <ChevronDownIcon
          className={`h-3.5 w-3.5 text-[var(--ink)] opacity-75 transition-transform duration-150 motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        // pt-2 acts as a hover bridge between the circle and menu on desktop
        <div className="absolute right-0 top-full z-30 w-52 pt-2">
          <div
            role="menu"
            aria-label="Impact and app info"
            className="flex flex-col divide-y divide-[var(--divider)] overflow-hidden rounded-[20px] bg-[var(--paper-card)] p-1.5 shadow-[var(--shadow-card)]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onClick();
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-[14px] px-3 text-left text-[14px] font-bold text-[var(--ink)] transition hover:bg-[var(--surface-tint)]"
            >
              <span>Your impact</span>
              <span className="text-[12px] font-bold text-[var(--ink-muted)]">
                {kept} kept
              </span>
            </button>

            <Link
              href="/about"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] w-full items-center rounded-[14px] px-3 text-[14px] font-bold text-[var(--ink)] transition hover:bg-[var(--surface-tint)]"
            >
              About &amp; privacy
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
