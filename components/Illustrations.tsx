interface IllustrationProps {
  className?: string;
}

/**
 * HillsIllustration — wide viewBox (1440×260) so the illustration looks great
 * at any desktop width. Three smooth rolling hill layers (no triangular trees)
 * plus a flat dark strip at the bottom for depth.
 *
 * preserveAspectRatio="xMidYMax slice" keeps the hills anchored to the bottom
 * edge and fills the full width at all sizes.
 */
export function HillsIllustration({ className = "" }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Back layer — lightest green, broad rolling wave */}
      <path
        d="M0 110
           C120 70 260 55 400 80
           C540 105 660 130 800 120
           C940 110 1080 75 1220 90
           C1320 102 1390 115 1440 110
           L1440 260 L0 260 Z"
        fill="var(--hill-1)"
      />
      {/* Middle layer — mid green, slightly steeper roll */}
      <path
        d="M0 155
           C100 125 230 110 380 135
           C520 158 650 175 800 165
           C950 155 1090 128 1240 148
           C1340 162 1400 170 1440 165
           L1440 260 L0 260 Z"
        fill="var(--hill-2)"
      />
      {/* Front layer — darkest green, closest to viewer */}
      <path
        d="M0 196
           C90 174 210 162 360 182
           C500 200 640 215 800 207
           C960 199 1100 178 1260 194
           C1360 206 1410 212 1440 208
           L1440 260 L0 260 Z"
        fill="var(--hill-3)"
      />
      {/* Flat forest strip at the very bottom — about 28 px tall */}
      <rect x="0" y="232" width="1440" height="28" fill="var(--forest)" />
    </svg>
  );
}

export function WaveIllustration({ className = "" }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 390 190"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M0 44C90 12 185 68 280 38C330 22 365 26 390 38V190H0V44Z"
        fill="var(--sky-soft)"
      />
      <path
        d="M0 84C98 54 195 106 296 76C340 64 370 68 390 78V190H0V84Z"
        fill="var(--mint)"
        fillOpacity="0.65"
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
      <path
        d="M0 120L76 58L158 122L248 44L332 114L390 76V200H0V120Z"
        fill="var(--hill-1)"
      />
      <path
        d="M0 148L98 92L190 148L290 86L390 142V200H0V148Z"
        fill="var(--hill-2)"
      />
      <path
        d="M0 176L18 150L36 176L56 146L76 176L330 176L350 148L370 176L390 156V200H0V176Z"
        fill="var(--forest)"
      />
    </svg>
  );
}
