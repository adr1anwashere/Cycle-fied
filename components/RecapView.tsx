"use client";

import { useState } from "react";
import { DonutChart } from "@/components/DonutChart";
import { ChevronLeftIcon } from "@/components/Icons";
import { HillsIllustration } from "@/components/Illustrations";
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

export function RecapView({
  history,
  onBack,
  onResetHistory,
}: RecapViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const percent = getSteeredAwayPercent(history);

  return (
    // Full-bleed gradient — no white side bands on desktop.
    // On phone: single column. On md+: two-column grid (donut left, recent list right).
    <section className="relative w-full min-h-dvh overflow-hidden bg-gradient-to-b from-[var(--sky-soft)] to-[var(--surface)]">
      {/* Subtle grain texture on the page background only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[url('/textures/grain.svg')] bg-[length:200px_200px] bg-repeat opacity-[var(--grain-opacity)]"
      />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-between px-5 pb-[130px] pt-6 md:max-w-[880px] md:px-7 md:pb-[160px]">
        <div className="flex flex-col gap-5">
          <header className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[44px] items-center gap-1 text-[16px] font-bold text-[var(--ink)]"
            >
              <ChevronLeftIcon className="h-5 w-5" />
              <span>Back</span>
            </button>
          </header>

          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-extrabold uppercase tracking-[0.07em] text-[var(--brand)]">
              Your impact
            </span>
            <h2 className="font-display text-[28px] font-extrabold leading-[1.12] text-[var(--ink)]">
              {history.kept} {history.kept === 1 ? "item" : "items"} kept out of
              the trash
            </h2>
          </div>

          {/* Two-column layout on md+: donut+legend on the left, recent list on the right */}
          <div className="md:grid md:grid-cols-2 md:gap-8">
            {/* Left column: donut chart + legend + percentage */}
            <div className="flex flex-col gap-5">
              <DonutChart kept={history.kept} byOutcome={history.byOutcome} />

              {history.kept === 0 ? (
                <p className="text-center text-[16px] font-semibold text-[var(--ink-muted)]">
                  Scan something to start your count.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    {KEPT_OUTCOMES.map((outcome) => {
                      const meta = OUTCOME_META[outcome];
                      return (
                        <div
                          key={outcome}
                          className="flex min-h-[44px] items-center justify-between rounded-full bg-[var(--surface)] px-4 shadow-[var(--shadow-card)]"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: meta.colorVar }}
                              aria-hidden="true"
                            />
                            <span className="text-[14px] font-bold text-[var(--ink)]">
                              {meta.label}
                            </span>
                          </div>
                          <span className="text-[15px] font-extrabold text-[var(--ink)]">
                            {history.byOutcome[outcome]}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[15px] font-semibold leading-[1.45] text-[var(--ink-muted)]">
                    {percent}% of your scans ({history.kept} of {history.scanned})
                    were steered away from the trash.
                  </p>
                </>
              )}
            </div>

            {/* Right column (md+): recently kept out list; hidden on phone when empty */}
            {history.recent.length > 0 && (
              <div className="mt-5 flex flex-col gap-2 md:mt-0">
                <h3 className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                  Recently kept out
                </h3>
                <ul className="max-h-[168px] overflow-y-auto rounded-[20px] bg-[var(--surface)] shadow-[var(--shadow-card)] md:max-h-none">
                  {history.recent.map((entry, idx) => {
                    const meta = OUTCOME_META[entry.outcome];
                    return (
                      <li
                        key={`${entry.at}-${idx}`}
                        className={`flex min-h-[52px] items-center justify-between gap-3 px-4 ${
                          idx > 0 ? "border-t border-[var(--divider)]" : ""
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: meta.colorVar }}
                            aria-hidden="true"
                          />
                          <span className="truncate text-[15px] font-semibold text-[var(--ink)]">
                            {entry.item}
                          </span>
                        </div>
                        <span className="shrink-0 text-[13px] font-bold text-[var(--ink-muted)]">
                          {meta.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6">
          {history.scanned > 0 && (
            <div className="flex flex-col items-center gap-2">
              {!confirmingReset ? (
                // "Reset my count" is now an outlined secondary button (min 44 px height)
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="min-h-[44px] rounded-full border-2 border-[var(--ink)] px-5 text-[14px] font-bold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-white"
                >
                  Reset my count
                </button>
              ) : (
                <div className="flex w-full items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onResetHistory();
                      setConfirmingReset(false);
                    }}
                    className="min-h-[44px] rounded-full bg-[var(--ink)] px-5 text-[14px] font-bold text-white"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="min-h-[44px] rounded-full bg-[var(--surface-tint)] px-5 text-[14px] font-bold text-[var(--ink)]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}

          <p className="text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
            Saved on this device only. Clearing your browser data resets it.
          </p>
        </div>
      </div>

      <HillsIllustration
        height="screen"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] w-full"
      />
    </section>
  );
}
