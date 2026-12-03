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
  /** Hills height preset ("home": 150/220, "screen": 110/140, "impact": none). */
  hillsHeight?: HillsHeight | "impact";
  /** Hill layers to render when PageShell manages its own backdrop. */
  hillsLayers?: readonly HillLayer[];
  /** True when mounted inside DescentBackdrop so cross-fade layers are shared. */
  managedBackdrop?: boolean;
  /** Extra classes applied to the main inner content area. */
  contentClassName?: string;
  children: ReactNode;
}

const BOTTOM_RESERVE: Record<"home" | "screen" | "impact", string> = {
  // Top ~64 px of the 220 px home hills SVG is transparent sky above the ridge
  home: "pb-[160px]",
  screen: "pb-[124px] md:pb-[156px]",
  impact: "pb-8 md:pb-12",
};

/**
 * Shared 1040 px header grid and content container (ui-upgrade-v2.md §3.3).
 * Background and hills come from DescentBackdrop during cross-fades.
 */
export function PageShell({
  headerLeft,
  headerRight,
  hillsHeight = "screen",
  hillsLayers = ALL_HILL_LAYERS,
  managedBackdrop = true,
  contentClassName = "",
  children,
}: PageShellProps) {
  const bottomReserve =
    hillsHeight === "home"
      ? BOTTOM_RESERVE.home
      : hillsHeight === "impact"
        ? BOTTOM_RESERVE.impact
        : BOTTOM_RESERVE.screen;

  return (
    <section
      className={`relative flex min-h-dvh w-full flex-col overflow-hidden ${
        managedBackdrop
          ? ""
          : "bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)]"
      }`.trim()}
    >
      {!managedBackdrop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[url('/textures/grain.svg')] bg-[length:200px_200px] bg-repeat opacity-[var(--grain-opacity)]"
        />
      )}

      {/* Shared 1040 px container so header & counter circle never shift between screens */}
      <div
        className={`relative z-10 mx-auto flex flex-1 w-full max-w-[1040px] flex-col px-5 pt-6 md:px-7 ${bottomReserve}`}
      >
        <header className="relative z-30 flex min-h-[48px] items-center justify-between">
          <div>{headerLeft}</div>
          <div>{headerRight}</div>
        </header>

        <div className={`flex flex-1 flex-col ${contentClassName}`.trim()}>
          {children}
        </div>
      </div>

      {!managedBackdrop && hillsHeight !== "impact" && (
        <HillsIllustration
          layers={hillsLayers}
          height={hillsHeight}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] w-full"
        />
      )}
    </section>
  );
}
