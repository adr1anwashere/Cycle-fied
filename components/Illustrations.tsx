interface IllustrationProps {
  className?: string;
}

/**
 * HillsIllustration — paths from ui-upgrade.md spec (viewBox 0 0 1280 180).
 * Three smooth rolling hill layers with subtle vertical gradients and faint
 * 1px white ridge lines, plus a flat dark band at the bottom.
 * preserveAspectRatio="xMidYMax slice" anchors to the bottom edge at all widths.
 */
export function HillsIllustration({ className = "" }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 1280 180"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="hill-grad-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2F8DD" />
          <stop offset="100%" stopColor="#CDEFC8" />
        </linearGradient>
        <linearGradient id="hill-grad-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A9E4B6" />
          <stop offset="100%" stopColor="#8FD6A0" />
        </linearGradient>
        <linearGradient id="hill-grad-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#62BC94" />
          <stop offset="100%" stopColor="#4FA77F" />
        </linearGradient>
      </defs>

      {/* Back layer */}
      <path
        d="M0 70 C160 30 320 60 520 74 C720 88 900 40 1280 52 L1280 180 L0 180Z"
        fill="url(#hill-grad-back)"
      />
      <path
        d="M0 70 C160 30 320 60 520 74 C720 88 900 40 1280 52"
        stroke="white"
        strokeOpacity="0.6"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />

      {/* Middle layer */}
      <path
        d="M0 108 C180 84 360 100 560 108 C780 118 1000 90 1280 98 L1280 180 L0 180Z"
        fill="url(#hill-grad-mid)"
      />
      <path
        d="M0 108 C180 84 360 100 560 108 C780 118 1000 90 1280 98"
        stroke="white"
        strokeOpacity="0.5"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />

      {/* Front layer */}
      <path
        d="M0 140 C200 124 420 136 640 140 C860 144 1060 128 1280 132 L1280 180 L0 180Z"
        fill="url(#hill-grad-front)"
      />
      <path
        d="M0 140 C200 124 420 136 640 140 C860 144 1060 128 1280 132"
        stroke="white"
        strokeOpacity="0.4"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />

      {/* Flat dark band — 22px tall at y=158 */}
      <rect x="0" y="158" width="1280" height="22" fill="#1F5C58" />
    </svg>
  );
}

/**
 * WaveIllustration — two flat layers per spec: #CFEFFA and #E4F6F1.
 * About 150px tall, full-bleed, no text on artwork.
 */
export function WaveIllustration({ className = "" }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 1280 150"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M0 40 C200 10 460 60 640 36 C820 12 1040 54 1280 32 L1280 150 L0 150Z"
        fill="#CFEFFA"
      />
      <path
        d="M0 78 C220 52 480 94 640 72 C800 50 1040 86 1280 70 L1280 150 L0 150Z"
        fill="#E4F6F1"
      />
    </svg>
  );
}

export function ForestIllustration({ className = "" }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 390 200"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="forest-grad-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2F8DD" />
          <stop offset="100%" stopColor="#CDEFC8" />
        </linearGradient>
        <linearGradient id="forest-grad-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A9E4B6" />
          <stop offset="100%" stopColor="#8FD6A0" />
        </linearGradient>
      </defs>

      <path
        d="M0 120L76 58L158 122L248 44L332 114L390 76V200H0V120Z"
        fill="url(#forest-grad-back)"
      />
      <path
        d="M0 120L76 58L158 122L248 44L332 114L390 76"
        stroke="white"
        strokeOpacity="0.6"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />

      <path
        d="M0 148L98 92L190 148L290 86L390 142V200H0V148Z"
        fill="url(#forest-grad-mid)"
      />
      <path
        d="M0 148L98 92L190 148L290 86L390 142"
        stroke="white"
        strokeOpacity="0.5"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />

      <path
        d="M0 176L18 150L36 176L56 146L76 176L330 176L350 148L370 176L390 156V200H0V176Z"
        fill="var(--forest)"
      />
    </svg>
  );
}
