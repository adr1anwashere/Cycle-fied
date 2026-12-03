"use client";

import { useEffect, useState } from "react";
import { CountUpStat } from "@/components/CountUpStat";
import { computeDonutSegments, KEPT_OUTCOMES, type KeptOutcome } from "@/lib/history";
import { OUTCOME_META } from "@/lib/outcomes";

interface DonutChartProps {
  kept: number;
  byOutcome: Record<KeptOutcome, number>;
  /** Extra classes for positioning (e.g. mx-0 on phones when beside breakdown). */
  className?: string;
}

const SIZE = 200;
const STROKE = 24;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Inline SVG donut chart: 130 px on phones, 180 px on desktop (ui-upgrade-v2.md §5.5). */
export function DonutChart({ kept, byOutcome, className = "mx-auto" }: DonutChartProps) {
  const segments = computeDonutSegments(byOutcome, CIRCUMFERENCE, 4);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      const frame = requestAnimationFrame(() => setDrawn(true));
      return () => cancelAnimationFrame(frame);
    }

    const frame = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const ariaLabel =
    kept === 0
      ? "0 items kept out of the trash"
      : `${kept} ${kept === 1 ? "item" : "items"} kept out: ${KEPT_OUTCOMES.map(
          (o) => `${byOutcome[o]} ${OUTCOME_META[o].label}`
        ).join(", ")}`;

  return (
    <div
      className={`relative flex h-[130px] w-[130px] shrink-0 items-center justify-center md:h-[180px] md:w-[180px] ${className}`.trim()}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-full w-full -rotate-90"
        role="img"
        aria-label={ariaLabel}
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="var(--track)"
          strokeWidth={STROKE}
        />

        {segments.map((seg) => (
          <circle
            key={seg.outcome}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={OUTCOME_META[seg.outcome].colorVar}
            strokeWidth={STROKE}
            strokeDasharray={`${drawn ? seg.length : 0} ${CIRCUMFERENCE}`}
            strokeDashoffset={seg.offset}
            strokeLinecap="butt"
            className="transition-[stroke-dasharray] duration-[550ms] ease-out motion-reduce:transition-none"
          />
        ))}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-[32px] font-extrabold leading-none text-[var(--ink)] md:text-[42px]">
          {kept > 0 ? <CountUpStat target={kept} durationMs={550} /> : 0}
        </span>
        <span className="mt-1 text-[12px] font-bold text-[var(--ink-muted)] md:text-[13px]">
          kept out
        </span>
      </div>
    </div>
  );
}
