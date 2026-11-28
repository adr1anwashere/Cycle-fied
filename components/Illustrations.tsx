interface IllustrationProps {
  className?: string;
}

export function HillsIllustration({ className = "" }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 390 200"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M0 78C72 34 150 38 228 74C295 105 344 96 390 68V200H0V78Z"
        fill="var(--hill-1)"
      />
      <path
        d="M0 112C82 84 166 96 244 128C304 152 350 132 390 108V200H0V112Z"
        fill="var(--hill-2)"
      />
      <path
        d="M0 144C96 122 184 146 276 156C330 162 365 148 390 138V200H0V144Z"
        fill="var(--hill-3)"
      />
      <path
        d="M0 176L14 154L28 176L44 150L60 176L78 158L94 176H390V200H0V176Z"
        fill="var(--forest)"
      />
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
