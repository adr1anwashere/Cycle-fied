import type { ReactNode } from "react";
import {
  ALL_HILL_LAYERS,
  HillsIllustration,
  type HillLayer,
  type HillsHeight,
} from "@/components/Illustrations";

interface PageShellProps {
  /** Left header content (BrandHeaderMark on Home, BackButton on subscreens). */
  headerLeft: ReactNode;
  /** Right header content (CounterCircle on all screens except Your impact). */
  headerRight?: ReactNode;
  /** Hills height preset or custom height class ("home": 150/220, "screen": 110/140). */
  hillsHeight?: HillsHeight;
  /** Hill layers to render (all four before Phase 4). */
  hillsLayers?: readonly HillLayer[];
  /** Extra classes applied to the main inner content area. */
  contentClassName?: string;
  children: ReactNode;
}

const BOTTOM_RESERVE: Record<"home" | "screen", string> = {
  home: "pb-[160px] md:pb-[228px]",
  screen: "pb-[124px] md:pb-[156px]",
};

/**
 * Shared full-bleed page wrapper (ui-upgrade-v2.md §3.3, §3.4, §3.6):
 * sky-to-mint gradient + 5% grain layer + 1040 px header grid + bottom hills.
 */
export function PageShell({
  headerLeft,
  headerRight,
  hillsHeight = "screen",
  hillsLayers = ALL_HILL_LAYERS,
  contentClassName = "",
  children,
}: PageShellProps) {
  const bottomReserve =
    hillsHeight === "home"
      ? BOTTOM_RESERVE.home
      : hillsHeight === "screen"
        ? BOTTOM_RESERVE.screen
        : "pb-[124px] md:pb-[156px]";

  return (
    <section className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)]">
      {/* Grain texture behind the page background only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[url('/textures/grain.svg')] bg-[length:200px_200px] bg-repeat opacity-[var(--grain-opacity)]"
      />

      {/* Shared 1040 px container so header & counter circle never shift between screens */}
      <div
        className={`relative z-10 mx-auto flex flex-1 w-full max-w-[1040px] flex-col px-5 pt-6 md:px-7 ${bottomReserve}`}
      >
        <header className="flex min-h-[48px] items-center justify-between">
          <div>{headerLeft}</div>
          <div>{headerRight}</div>
        </header>

        <div className={`flex flex-1 flex-col ${contentClassName}`.trim()}>
          {children}
        </div>
      </div>

      <HillsIllustration
        layers={hillsLayers}
        height={hillsHeight}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] w-full"
      />
    </section>
  );
}
