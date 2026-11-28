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
  /** True when result came from a sample photo — shows "Sample photo" badge. */
  isSample: boolean;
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
  isSample,
  onOpenRecap,
  onReset,
}: ResultCardProps) {
  const primary = OUTCOME_META[result.recommendation];
  const fallback = OUTCOME_META[result.fallback];

  return (
    // Full-bleed white section — edge to edge on all widths.
      <section className="relative min-h-dvh w-full overflow-hidden bg-[var(--surface)]">

        {/* Shared header — single column, always above the two-column body */}
        <div className="mx-auto w-full max-w-[1040px] px-7 pt-6">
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
        </div>

        {/*
        Body — single column on phones, two-column on md+.
        Left: sticky photo (cover, max 440px tall).
        Right: item info, outcome, reason, fallback, action buttons.
      */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-7 pb-6 pt-4 md:flex-row md:items-start md:gap-10 md:pb-[180px]">

            {/* ── LEFT: photo (sticky on desktop) ── */}
            <div className="w-full md:sticky md:top-6 md:max-w-[480px] md:shrink-0">
              <div className="relative overflow-hidden rounded-[24px] bg-[var(--surface-tint)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={result.item}
                  className="aspect-[16/10] w-full object-cover object-center md:aspect-auto md:max-h-[440px]"
                />
                {isSample && (
                  <span className="absolute left-3 top-3 rounded-full bg-[var(--ink)]/70 px-3 py-1 text-[12px] font-bold text-white">
                    Sample photo
                  </span>
                )}
              </div>
            </div>

            {/* ── RIGHT: content + actions ── */}
            <div className="flex w-full flex-col gap-5">

              {/* Item name (26px desktop) and condition (15px) */}
              <div className="flex flex-col gap-1">
                <h2 className="text-[20px] font-extrabold leading-[1.2] text-[var(--ink)] md:text-[26px]">
                  {cap(result.item)}
                </h2>
                <p className="text-[14px] font-semibold text-[var(--ink-muted)] md:text-[15px]">
                  {cap(result.condition)}
                </p>
              </div>

              {/* Best option */}
              <div className="flex flex-col gap-3">
                <span className="text-[13px] font-extrabold uppercase tracking-[0.07em] text-[var(--brand)]">
                  Best option
                </span>

                {/* Outcome icon (64px on desktop) + outcome word (64px on desktop) */}
                <div className="flex items-center gap-4">
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full md:h-16 md:w-16"
                    style={{
                      backgroundColor: primary.colorVar,
                      color: primary.iconColor,
                    }}
                  >
                    <OutcomeIcon outcome={result.recommendation} className="h-7 w-7 md:h-8 md:w-8" />
                  </div>
                  <p className="font-display text-[50px] font-extrabold leading-none text-[var(--ink)] md:text-[64px]">
                    {primary.label}
                  </p>
                </div>

                {/* Reason: 17px desktop */}
                <p className="text-[16px] leading-[1.45] text-[var(--ink-muted)] md:text-[17px]">
                  {result.reason}
                </p>

                {/* Fallback pill */}
                <div className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[var(--surface-tint)] px-4 text-[14px] font-bold text-[var(--ink)]">
                  <span>Or you could: {fallback.label}</span>
                </div>
              </div>

              {/*
            Action block.
            Phone: mt-auto + pb-[160px] clears the wave.
            md+:  mt-6, no pinning, no wave padding.
          */}
              <div className="mt-auto flex flex-col gap-3 pb-[160px] pt-6 md:mt-6 md:pb-6">
                {/* Primary: Find … near me (56px) */}
                <FindPlaceButton
                  recommendation={result.recommendation}
                  item={result.item}
                  searchHint={result.searchHint}
                />
                {/* Secondary: Try another item — outlined style per spec */}
                <button
                  type="button"
                  onClick={onReset}
                  className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] border-2 border-[var(--ink)] px-6 text-[16px] font-bold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-white active:brightness-95"
                >
                  Try another item
                </button>
                <p className="text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
                  AI can be wrong. Check local rules.
                </p>
              </div>
            </div>
          </div>

          {/* Wave: full-bleed, ~150px tall, two flat layers (#CFEFFA, #E4F6F1). */}
          <WaveIllustration className="pointer-events-none absolute inset-x-0 bottom-0 h-[150px] w-full" />
      </section>
      );
}
