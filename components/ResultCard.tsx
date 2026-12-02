import { CounterCircle } from "@/components/CounterCircle";
import { FindPlaceButton } from "@/components/FindPlaceButton";
import { OutcomeIcon } from "@/components/Icons";
import { PageShell } from "@/components/PageShell";
import {
  BackButton,
  CreamCard,
  OrYouCouldLine,
  PhotoFrame,
  SECONDARY_BUTTON_CLASS,
} from "@/components/ui";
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

/** Result screen (ui-upgrade-v2.md §5.3). */
export function ResultCard({
  result,
  previewUrl,
  keptCount,
  isSample,
  onOpenRecap,
  onReset,
}: ResultCardProps) {
  const primary = OUTCOME_META[result.recommendation];

  return (
    <PageShell
      headerLeft={<BackButton onClick={onReset} />}
      headerRight={
        <CounterCircle kept={keptCount} onClick={onOpenRecap} ringTone="ink" />
      }
      hillsHeight="screen"
    >
      {/*
        Body: single column on phones (fits at 390 x 844), two-column 480px / 1fr on md+.
      */}
      <div className="flex flex-col gap-3.5 pt-3 md:grid md:grid-cols-[minmax(0,480px)_minmax(0,1fr)] md:items-start md:gap-[56px] md:pt-6">
        {/* ── LEFT: tilted white photo frame (matches Ready & Loading geometry) ── */}
        <div className="w-full md:sticky md:top-6">
          <PhotoFrame
            src={previewUrl}
            alt={result.item}
            isSample={isSample}
            imgClassName="h-[170px] md:h-[390px]"
          />
        </div>

        {/* ── RIGHT: cream paper answer card ── */}
        <CreamCard className="flex w-full flex-col gap-3 p-[16px_18px] md:gap-4 md:p-[26px_28px]">
          <div className="flex flex-col gap-0.5 md:gap-1">
            <h2 className="text-[20px] font-extrabold leading-[1.2] text-[var(--ink)] md:text-[26px]">
              {cap(result.item)}
            </h2>
            <p className="text-[13.5px] font-semibold text-[var(--ink-muted)] md:text-[15px]">
              {cap(result.condition)}
            </p>
          </div>

          <div className="flex flex-col gap-2 md:gap-3">
            <span className="text-[12px] font-extrabold uppercase tracking-[0.07em] text-[var(--brand)] md:text-[13px]">
              Best option
            </span>

            <div className="flex items-center gap-3 md:gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full md:h-16 md:w-16"
                style={{
                  backgroundColor: primary.colorVar,
                  color: primary.iconColor,
                }}
              >
                <OutcomeIcon
                  outcome={result.recommendation}
                  className="h-6 w-6 md:h-8 md:w-8"
                />
              </div>
              <p className="font-display text-[44px] font-extrabold leading-none text-[var(--ink)] md:text-[64px]">
                {primary.label}
              </p>
            </div>

            <p className="text-[14.5px] leading-[1.42] text-[var(--ink-muted)] md:text-[17px] md:leading-[1.45]">
              {result.reason}
            </p>

            <OrYouCouldLine fallback={result.fallback} />
          </div>

          <div className="flex flex-col gap-2.5 pt-1 md:gap-3 md:pt-2">
            <FindPlaceButton
              recommendation={result.recommendation}
              item={result.item}
              searchHint={result.searchHint}
            />
            <button
              type="button"
              onClick={onReset}
              className={SECONDARY_BUTTON_CLASS}
            >
              Try another item
            </button>
            <p className="text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
              AI can be wrong. Check local rules.
            </p>
          </div>
        </CreamCard>
      </div>
    </PageShell>
  );
}
