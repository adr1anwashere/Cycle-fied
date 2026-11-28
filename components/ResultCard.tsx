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
  /** True when the result came from a sample photo — shows a "Sample photo" tag. */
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
    <section className="relative w-full overflow-hidden bg-[var(--surface)]">

      {/*
        SHARED HEADER — always single-column, sits above the two-column body.
        Keeps the Back button and counter circle aligned regardless of layout.
      */}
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
        BODY — single column on phones, two-column grid on md+.
        Left col: sticky photo (up to 480px tall on desktop).
        Right col: all the text content and action buttons.
      */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-7 pb-6 pt-4 md:flex-row md:items-start md:gap-10">

        {/* ── LEFT: photo ── */}
        <div className="w-full md:sticky md:top-6 md:max-w-[440px] md:shrink-0">
          <div className="relative overflow-hidden rounded-[24px] bg-[var(--surface-tint)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={result.item}
              className="aspect-[16/10] w-full object-cover object-center md:aspect-auto md:max-h-[480px]"
            />
            {/* "Sample photo" badge — only shown when result came from a sample */}
            {isSample && (
              <span className="absolute left-3 top-3 rounded-full bg-[var(--ink)]/70 px-3 py-1 text-[12px] font-bold text-white">
                Sample photo
              </span>
            )}
          </div>
        </div>

        {/* ── RIGHT: content + actions ── */}
        <div className="flex w-full flex-col gap-5 md:min-h-[400px]">

          {/* Item name and condition */}
          <div className="flex flex-col gap-1">
            <h2 className="text-[20px] font-extrabold leading-[1.2] text-[var(--ink)]">
              {cap(result.item)}
            </h2>
            <p className="text-[14px] font-semibold text-[var(--ink-muted)]">
              {cap(result.condition)}
            </p>
          </div>

          {/* Best option */}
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
            Action block.
            Phone: mt-auto pins it to the bottom of the flex column,
                   pb-[200px] clears the wave illustration.
            md+:   mt-6 sits right below the fallback pill; no pinning, no wave padding.
          */}
          <div className="mt-auto flex flex-col gap-3 pb-[200px] pt-6 md:mt-6 md:pb-6">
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
                  : "flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--surface-tint)] px-6 text-[16px] font-bold text-[var(--ink)] transition active:brightness-95"
              }
            >
              Try another item
            </button>
            <p className="text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
              AI can be wrong. Check local rules.
            </p>
          </div>
        </div>
      </div>

      {/* Wave: full viewport width, anchored to bottom. Only visible on phones
          because on desktop the action block is not at the bottom. */}
      <WaveIllustration className="pointer-events-none absolute inset-x-0 bottom-0 h-[190px] w-full md:hidden" />
    </section>
  );
}
