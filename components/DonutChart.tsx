import { computeDonutSegments, KEPT_OUTCOMES, type KeptOutcome } from "@/lib/history";
import { OUTCOME_META } from "@/lib/outcomes";

interface DonutChartProps {
  kept: number;
  byOutcome: Record<KeptOutcome, number>;
}

const SIZE = 200;
const STROKE = 24;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function DonutChart({ kept, byOutcome }: DonutChartProps) {
  const segments = computeDonutSegments(byOutcome, CIRCUMFERENCE, 4);

  const ariaLabel =
    kept === 0
      ? "0 items kept out of the trash"
      : `${kept} ${kept === 1 ? "item" : "items"} kept out: ${KEPT_OUTCOMES.map(
          (o) => `${byOutcome[o]} ${OUTCOME_META[o].label}`
        ).join(", ")}`;

  return (
    <div className="relative mx-auto flex h-[200px] w-[200px] items-center justify-center">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-[200px] w-[200px] -rotate-90"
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
            strokeDasharray={`${seg.length} ${CIRCUMFERENCE}`}
            strokeDashoffset={seg.offset}
            strokeLinecap="butt"
          />
        ))}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-[44px] font-extrabold leading-none text-[var(--ink)]">
          {kept}
        </span>
        <span className="mt-1 text-[13px] font-bold text-[var(--ink-muted)]">
          kept out
        </span>
      </div>
    </div>
  );
}
