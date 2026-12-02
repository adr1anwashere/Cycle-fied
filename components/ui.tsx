import type { ReactNode } from "react";
import { ChevronLeftIcon, LogoMark } from "@/components/Icons";
import { OUTCOME_META } from "@/lib/outcomes";
import { RECOMMENDATIONS, type Recommendation } from "@/lib/schema";

/** Shared button class tokens per ui-upgrade-v2.md §3.5. */
export const PRIMARY_BUTTON_CLASS =
  "flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-6 text-[16px] font-bold text-white transition active:brightness-95 md:min-h-[56px] md:text-[17px]";

export const SECONDARY_BUTTON_CLASS =
  "flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-[var(--btn-secondary-border)] bg-white px-6 text-[16px] font-bold text-[var(--ink)] transition hover:bg-[var(--surface-tint)] active:brightness-95 md:min-h-[54px]";

export const QUIET_LINK_BUTTON_CLASS =
  "inline-flex min-h-[44px] items-center justify-center px-3 text-[14px] font-bold text-[var(--ink)] underline underline-offset-4 transition hover:text-[var(--brand)] md:text-[15px]";

/** Solid cream paper card — 24 px radius, soft navy shadow, no border. */
export function CreamCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[24px] bg-[var(--paper-card)] shadow-[var(--shadow-card)] ${className}`.trim()}
    >
      {children}
    </div>
  );
}

/**
 * Tilted white photo frame shared across Ready, Loading, and Result (§3.1, §3.8).
 * Inner margin prevents the -1deg / -1.2deg rotation from causing horizontal scroll.
 */
export function PhotoFrame({
  src,
  alt,
  isSample = false,
  overlay,
  imgClassName = "",
  className = "",
}: {
  src: string;
  alt: string;
  isSample?: boolean;
  overlay?: ReactNode;
  imgClassName?: string;
  className?: string;
}) {
  return (
    <div className={`px-2 md:px-0 ${className}`.trim()}>
      <div className="relative -rotate-[1deg] rounded-[6px] bg-white p-[10px] shadow-[var(--shadow-photo)] md:-rotate-[1.2deg] md:p-[14px]">
        <div className="relative overflow-hidden rounded-[3px] bg-[var(--surface-tint)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className={`block w-full object-cover object-center ${imgClassName}`.trim()}
          />
          {overlay}
          {isSample && (
            <span className="absolute left-3 top-3 rounded-full bg-[var(--ink)]/75 px-3 py-1 text-[12px] font-bold text-white">
              Sample photo
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Back button with chevron icon + "Back" label (§3.3). */
export function BackButton({
  onClick,
  className = "text-[var(--ink)]",
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-[44px] items-center gap-1 pr-2 text-[16px] font-bold ${className}`.trim()}
    >
      <ChevronLeftIcon className="h-5 w-5" />
      <span>Back</span>
    </button>
  );
}

/** Cyclefied logo mark + Fraunces wordmark (§3.2, §3.3). */
export function BrandHeaderMark() {
  return (
    <div className="flex items-center gap-2 text-[var(--ink)]">
      <LogoMark className="h-[26px] w-[26px]" />
      <span className="font-display text-[17px] font-extrabold">Cyclefied</span>
    </div>
  );
}

/**
 * Single-line outcome legend: 10 px colored dot + 13 px bold navy label, no pills (§3.5).
 * Sized with 12 px phone gap so all five outcomes fit on one line at 360 px.
 */
export function OutcomeLegend({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex flex-nowrap items-center gap-x-3 md:gap-x-[18px] ${className}`.trim()}
      aria-label="Possible outcomes"
    >
      {RECOMMENDATIONS.map((outcome) => {
        const meta = OUTCOME_META[outcome];
        return (
          <span
            key={outcome}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-bold text-[var(--ink)]"
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: meta.colorVar }}
              aria-hidden="true"
            />
            <span>{meta.label}</span>
          </span>
        );
      })}
    </div>
  );
}

/** Plain fallback line: 10 px colored dot + "Or you could: ..." (not a pill, §3.5). */
export function OrYouCouldLine({
  fallback,
  className = "",
}: {
  fallback: Recommendation;
  className?: string;
}) {
  const meta = OUTCOME_META[fallback];
  return (
    <p
      className={`inline-flex items-center gap-2 text-[14px] font-bold text-[var(--ink)] ${className}`.trim()}
    >
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: meta.colorVar }}
        aria-hidden="true"
      />
      <span>Or you could: {meta.label}</span>
    </p>
  );
}
