import {
  ALL_HILL_LAYERS,
  HillsIllustration,
} from "@/components/Illustrations";

export type DescentStage = "home" | "ready" | "result" | "impact";

interface DescentBackdropProps {
  stage: DescentStage;
}

/**
 * Stacked full-bleed background and hills for the Phase 4 "Green descent".
 * Cross-fades opacity (250 ms, instant on reduced motion) without animating
 * CSS `background` gradients directly (ui-upgrade-v2.md §6 Phase 4).
 */
export function DescentBackdrop({ stage }: DescentBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Stacked background layers */}
      <div
        className={`descent-layer absolute inset-0 bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)] ${
          stage === "home" ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`descent-layer absolute inset-0 bg-[var(--hill-2)] ${
          stage === "ready" ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`descent-layer absolute inset-0 bg-[var(--hill-3)] ${
          stage === "result" ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`descent-layer absolute inset-0 bg-[var(--forest)] ${
          stage === "impact" ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Grain stays at 0.05 opacity on every page background */}
      <div className="absolute inset-0 bg-[url('/textures/grain.svg')] bg-[length:200px_200px] bg-repeat opacity-[var(--grain-opacity)]" />

      {/* Stacked hills layers matching each stage */}
      <HillsIllustration
        layers={ALL_HILL_LAYERS}
        height="home"
        className={`descent-layer absolute inset-x-0 bottom-0 w-full ${
          stage === "home" ? "opacity-100" : "opacity-0"
        }`}
      />
      <HillsIllustration
        layers={["front", "band"]}
        height="screen"
        className={`descent-layer absolute inset-x-0 bottom-0 w-full ${
          stage === "ready" ? "opacity-100" : "opacity-0"
        }`}
      />
      <HillsIllustration
        layers={["forest", "band"]}
        height="screen"
        className={`descent-layer absolute inset-x-0 bottom-0 w-full ${
          stage === "result" ? "opacity-100" : "opacity-0"
        }`}
      />
      {/* stage === "impact": no hills (#1F5C58 solid) */}
    </div>
  );
}
