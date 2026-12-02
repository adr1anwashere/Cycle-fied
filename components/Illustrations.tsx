import { useId } from "react";

export type HillLayer = "back" | "middle" | "front" | "forest" | "band";

export const ALL_HILL_LAYERS: readonly HillLayer[] = [
  "back",
  "middle",
  "front",
  "band",
];

export type HillsHeight = "home" | "screen" | (string & {});

const HEIGHT_CLASSES: Record<"home" | "screen", string> = {
  home: "h-[150px] md:h-[220px]",
  screen: "h-[110px] md:h-[140px]",
};

interface HillsIllustrationProps {
  /** Which hill layers to render (defaults to all four). */
  layers?: readonly HillLayer[];
  /** Preset ("home" | "screen") or Tailwind height utility classes. */
  height?: HillsHeight;
  className?: string;
}

/**
 * Single shared HillsIllustration across all screens (ui-upgrade-v2.md §3.4).
 * Smooth rolling cubic-bezier layers, 1px white ridge lines, and dark #1F5C58 band.
 */
export function HillsIllustration({
  layers = ALL_HILL_LAYERS,
  height = "screen",
  className = "",
}: HillsIllustrationProps) {
  const uid = useId();
  const backGradId = `hill-back-${uid}`;
  const midGradId = `hill-mid-${uid}`;
  const frontGradId = `hill-front-${uid}`;

  const show = new Set<HillLayer>(layers);
  const heightClass =
    height === "home"
      ? HEIGHT_CLASSES.home
      : height === "screen"
        ? HEIGHT_CLASSES.screen
        : height;

  return (
    <svg
      viewBox="0 0 1280 180"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      aria-hidden="true"
      className={`${heightClass} ${className}`.trim()}
    >
      <defs>
        <linearGradient id={backGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--hill-back-top)" />
          <stop offset="100%" stopColor="var(--hill-back-bottom)" />
        </linearGradient>
        <linearGradient id={midGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--hill-mid-top)" />
          <stop offset="100%" stopColor="var(--hill-mid-bottom)" />
        </linearGradient>
        <linearGradient id={frontGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--hill-front-top)" />
          <stop offset="100%" stopColor="var(--hill-front-bottom)" />
        </linearGradient>
      </defs>

      {show.has("back") && (
        <>
          <path
            d="M0 70 C160 30 320 60 520 74 C720 88 900 40 1280 52 L1280 180 L0 180Z"
            fill={`url(#${backGradId})`}
          />
          <path
            d="M0 70 C160 30 320 60 520 74 C720 88 900 40 1280 52"
            stroke="white"
            strokeOpacity="0.6"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}

      {show.has("middle") && (
        <>
          <path
            d="M0 108 C180 84 360 100 560 108 C780 118 1000 90 1280 98 L1280 180 L0 180Z"
            fill={`url(#${midGradId})`}
          />
          <path
            d="M0 108 C180 84 360 100 560 108 C780 118 1000 90 1280 98"
            stroke="white"
            strokeOpacity="0.5"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}

      {show.has("front") && (
        <>
          <path
            d="M0 140 C200 124 420 136 640 140 C860 144 1060 128 1280 132 L1280 180 L0 180Z"
            fill={`url(#${frontGradId})`}
          />
          <path
            d="M0 140 C200 124 420 136 640 140 C860 144 1060 128 1280 132"
            stroke="white"
            strokeOpacity="0.4"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}

      {show.has("forest") && (
        <>
          <path
            d="M0 140 C200 124 420 136 640 140 C860 144 1060 128 1280 132 L1280 180 L0 180Z"
            fill="var(--forest)"
          />
          <path
            d="M0 140 C200 124 420 136 640 140 C860 144 1060 128 1280 132"
            stroke="white"
            strokeOpacity="0.35"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}

      {show.has("band") && (
        <rect x="0" y="158" width="1280" height="22" fill="var(--forest)" />
      )}
    </svg>
  );
}
