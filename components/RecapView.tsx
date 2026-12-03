"use client";

import { useState } from "react";
import { CountUpStat } from "@/components/CountUpStat";
import { DonutChart } from "@/components/DonutChart";
import { PageShell } from "@/components/PageShell";
import {
  BackButton,
  CreamCard,
  QUIET_LINK_BUTTON_CLASS,
} from "@/components/ui";
import {
  getSteeredAwayPercent,
  KEPT_OUTCOMES,
  type HistoryState,
} from "@/lib/history";
import { OUTCOME_META } from "@/lib/outcomes";

interface RecapViewProps {
  history: HistoryState;
  onBack: () => void;
  onResetHistory: () => void;
}

/** Capitalize the first letter of a stored item name for display only (§4). */
function cap(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Your impact screen (ui-upgrade-v2.md §5.5). */
export function RecapView({
  history,
  onBack,
  onResetHistory,
}: RecapViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const percent = getSteeredAwayPercent(history);
  const hasKept = history.kept > 0;

  return (
    <PageShell
      headerLeft={
        <BackButton onClick={onBack} className="text-[var(--cream-ink)]" />
      }
      hillsHeight="impact"
      contentClassName="pt-4 md:pt-6"
    >
      {/* Screen heading on dark forest #1F5C58 — cream title + mint eyebrow (§3.9, §6 Phase 4) */}
      <div className="home-rise-1 flex flex-col gap-1.5">
        <span className="text-[12px] font-extrabold uppercase tracking-[0.07em] text-[var(--eyebrow-green)] md:text-[13px]">
          Your impact
        </span>
        <h2 className="font-display text-[28px] font-extrabold leading-[1.12] text-[var(--cream-ink)] [text-wrap:balance] md:text-[40px]">
          {history.kept} {history.kept === 1 ? "item" : "items"} kept out{" "}
          <br className="md:hidden" />
          of the trash
        </h2>
      </div>

      {/* Two-column layout on md+: 480 px left / 1fr right, gap 48 px (§5.5) */}
      <div className="mt-5 flex flex-col gap-5 md:mt-6 md:grid md:grid-cols-[minmax(0,480px)_minmax(0,1fr)] md:items-start md:gap-12">
        {/* ── LEFT CARD: donut + breakdown + percentage stat ── */}
        <CreamCard className="home-rise-3 flex flex-col gap-4 p-4 md:gap-5 md:p-6">
          {!hasKept ? (
            <div className="flex flex-col items-center gap-4 py-2">
              <DonutChart kept={history.kept} byOutcome={history.byOutcome} />
              <p className="text-center text-[15px] font-semibold text-[var(--ink-muted)] md:text-[16px]">
                Scan something to start your count.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-4 md:flex-col md:items-stretch md:gap-5">
              {/* Donut: 130 px beside breakdown on phone; 180 px centered above breakdown on desktop */}
              <DonutChart
                kept={history.kept}
                byOutcome={history.byOutcome}
                className="mx-0 md:mx-auto"
              />

              {/* Four plain outcome rows — zero rows dimmed to 50% (§5.5) */}
              <div className="min-w-0 flex-1 divide-y divide-[var(--divider)]">
                {KEPT_OUTCOMES.map((outcome) => {
                  const meta = OUTCOME_META[outcome];
                  const count = history.byOutcome[outcome];
                  return (
                    <div
                      key={outcome}
                      className={`flex min-h-[34px] items-center justify-between gap-2 py-1.5 md:min-h-[40px] ${
                        count === 0 ? "opacity-50" : ""
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: meta.colorVar }}
                          aria-hidden="true"
                        />
                        <span className="truncate text-[13px] font-bold text-[var(--ink)] md:text-[15px]">
                          {meta.label}
                        </span>
                      </div>
                      <span className="shrink-0 text-[14px] font-extrabold text-[var(--ink)] md:text-[15px]">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Steered-away percentage stat (shown whenever at least 1 scan happened) */}
          {history.scanned > 0 && (
            <div className="flex items-baseline gap-3 border-t border-[var(--divider)] pt-4">
              <span className="font-display shrink-0 text-[30px] font-extrabold leading-none text-[var(--ink)] md:text-[36px]">
                <CountUpStat target={percent} suffix="%" durationMs={550} />
              </span>
              <p className="text-[14px] font-semibold leading-[1.4] text-[var(--ink-muted)] md:text-[15px]">
                of your scans ({history.kept} of {history.scanned}) were steered
                away from the trash.
              </p>
            </div>
          )}
        </CreamCard>

        {/* ── RIGHT COLUMN: Recently kept out card + quiet Reset + footnote ── */}
        <div
          className="home-rise-3 flex flex-col gap-4"
          style={{ animationDelay: "160ms" }}
        >
          {history.recent.length > 0 && (
            <CreamCard className="p-4 md:p-6">
              <h3 className="pb-2 text-[12px] font-extrabold uppercase tracking-[0.07em] text-[var(--ink-muted)] md:text-[13px]">
                Recently kept out
              </h3>
              {/* Shows ~3 rows cleanly on phones, ~5 rows on desktop; scrolls for older entries */}
              <ul className="max-h-[144px] divide-y divide-[var(--divider)] overflow-y-auto md:max-h-[240px]">
                {history.recent.map((entry, idx) => {
                  const meta = OUTCOME_META[entry.outcome];
                  return (
                    <li
                      key={`${entry.at}-${idx}`}
                      className="flex min-h-[48px] items-center justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: meta.colorVar }}
                          aria-hidden="true"
                        />
                        <span className="truncate text-[14.5px] font-semibold text-[var(--ink)] md:text-[15px]">
                          {cap(entry.item)}
                        </span>
                      </div>
                      <span className="shrink-0 text-[13px] font-bold text-[var(--ink-muted)]">
                        {meta.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </CreamCard>
          )}

          {/* Reset + device-only footnote inside CreamCard so nothing small sits on #1F5C58 */}
          <CreamCard className="flex flex-col items-center gap-2 p-4">
            {history.scanned > 0 && (
              <>
                {!confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className={QUIET_LINK_BUTTON_CLASS}
                  >
                    Reset my count
                  </button>
                ) : (
                  <div className="flex w-full max-w-[320px] items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onResetHistory();
                        setConfirmingReset(false);
                      }}
                      className="flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[var(--ink)] px-4 text-[14px] font-bold text-white transition active:brightness-95"
                    >
                      Confirm reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-[var(--btn-secondary-border)] bg-white px-4 text-[14px] font-bold text-[var(--ink)] transition hover:bg-[var(--surface-tint)] active:brightness-95"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </>
            )}

            <p className="text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
              Saved on this device only. Clearing your browser data resets it.
            </p>
          </CreamCard>
        </div>
      </div>
    </PageShell>
  );
}
