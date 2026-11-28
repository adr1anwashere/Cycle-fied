import { CounterCircle } from "@/components/CounterCircle";
import { FindPlaceButton } from "@/components/FindPlaceButton";
import { ChevronLeftIcon, OutcomeIcon } from "@/components/Icons";
import { WaveIllustration } from "@/components/Illustrations";
import { OUTCOME_META } from "@/lib/outcomes";
import type { AnalyzeResult } from "@/lib/schema";

interface ResultCardProps {
  result: AnalyzeResult;
  previewUrl: string;
  keptCount: number;
  onOpenRecap: () => void;
  onReset: () => void;
}

/** Capitalize the first letter of a string for display only. */
function cap(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function ResultCard({
  result,
  previewUrl,
  keptCount,
  onOpenRecap,
  onReset,
}: ResultCardProps) {
  const primary = OUTCOME_META[result.recommendation];
  const fallback = OUTCOME_META[result.fallback];

  return (
    // Full-bleed white section — background now fills full viewport width.
    // Content stays in a centered 480 px column.
    <section className="relative w-full overflow-hidden bg-[var(--surface)]">
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-5 px-7 py-6">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[44px] items-center gap-1 text-[16px] font-bold text-[var(--ink)]"
          >
            <ChevronLeftIcon className="h-5 w-5" />
            <span>Back</span>
          </button>
          <CounterCircle kept={keptCount} onClick={onOpenRecap} />
        </header>

        {/* Photo preview: 16/10 aspect ratio, max 240 px tall, full column width */}
        <div className="overflow-hidden rounded-[24px] bg-[var(--surface-tint)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={result.item}
            className="aspect-[16/10] max-h-[240px] w-full object-cover object-center"
          />
        </div>

        <div className="flex flex-col gap-1">
          {/* Capitalize first letter for display only — stored value is unchanged */}
          <h2 className="text-[20px] font-extrabold leading-[1.2] text-[var(--ink)]">
            {cap(result.item)}
          </h2>
          <p className="text-[14px] font-semibold text-[var(--ink-muted)]">
            {cap(result.condition)}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[13px] font-extrabold uppercase tracking-[0.07em] text-[var(--brand)]">
            Best option
          </span>

          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: primary.colorVar,
                color: primary.iconColor,
              }}
            >
              <OutcomeIcon outcome={result.recommendation} className="h-7 w-7" />
            </div>
            <p className="text-[50px] font-extrabold leading-none text-[var(--ink)]">
              {primary.label}
            </p>
          </div>

          <p className="text-[16px] leading-[1.45] text-[var(--ink-muted)]">
            {result.reason}
          </p>

          <div className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[var(--surface-tint)] px-4 text-[14px] font-bold text-[var(--ink)]">
            <span>Or you could: {fallback.label}</span>
          </div>
        </div>

        {/*
          Action block:
          - Mobile: mt-auto pushes it to the bottom of the flex column.
          - md+: static flow, sits right below the fallback pill with pt-6 spacing.
        */}
        <div className="mt-auto flex flex-col gap-3 pt-6 md:mt-0">
          <FindPlaceButton
            recommendation={result.recommendation}
            item={result.item}
            searchHint={result.searchHint}
          />
          <button
            type="button"
            onClick={onReset}
            className={
              result.recommendation === "trash"
                ? "flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
                : "flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-white/90 px-6 text-[16px] font-bold text-[var(--ink)] transition active:brightness-95"
            }
          >
            Try another item
          </button>
          <p className="pb-[200px] text-center text-[12px] leading-[1.4] text-[var(--ink-muted)] md:pb-6">
            AI can be wrong. Check local rules.
          </p>
        </div>
      </div>

      {/* Wave illustration: full viewport width, anchored to bottom */}
      <WaveIllustration className="pointer-events-none absolute inset-x-0 bottom-0 h-[190px] w-full" />
    </section>
  );
}
