"use client";

import { useState } from "react";
import { DonutChart } from "@/components/DonutChart";
import { ChevronLeftIcon } from "@/components/Icons";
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
    <section className="flex min-h-screen w-full flex-col justify-between bg-gradient-to-b from-[var(--sky-soft)] to-[var(--surface)] px-7 py-6">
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
          <h2 className="text-[28px] font-extrabold leading-[1.12] text-[var(--ink)]">
            {history.kept} {history.kept === 1 ? "item" : "items"} kept out of
            the trash
          </h2>
        </div>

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
                    className="flex min-h-[44px] items-center justify-between rounded-full bg-[var(--surface)] px-4 shadow-[0_2px_12px_rgba(31,42,90,0.08)]"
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

            {history.recent.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                  Recently kept out
                </h3>
                <ul className="max-h-[168px] overflow-y-auto rounded-[20px] bg-[var(--surface)] shadow-[0_2px_12px_rgba(31,42,90,0.08)]">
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
          </>
        )}
      </div>

      <div className="flex flex-col gap-3 pt-6">
        {history.scanned > 0 && (
          <div className="flex flex-col items-center gap-2">
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="min-h-[44px] px-4 text-[14px] font-bold text-[var(--ink-muted)] underline-offset-4 hover:underline"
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
    </section>
  );
}
