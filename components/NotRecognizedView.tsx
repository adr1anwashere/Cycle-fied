import { CounterCircle } from "@/components/CounterCircle";
import {
  CheckIcon,
  ChevronLeftIcon,
  HelpCircleIcon,
} from "@/components/Icons";
import { HillsIllustration } from "@/components/Illustrations";

interface NotRecognizedViewProps {
  /** Preview URL of the analyzed photo — shown as a small thumbnail */
  previewUrl?: string;
  keptCount: number;
  onOpenRecap: () => void;
  onRetry: () => void;
  onReset: () => void;
}

// Updated tips per ui-upgrade.md spec A6
const PHOTO_TIPS = [
  "Center one item in the frame",
  "Show the whole item in good light",
  "Remove clutter from the background",
];

export function NotRecognizedView({
  previewUrl,
  keptCount,
  onOpenRecap,
  onRetry,
  onReset,
}: NotRecognizedViewProps) {
  return (
    // Full-bleed gradient — edge to edge on desktop.
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[var(--surface)] to-[var(--mint-soft)]">
      {/* Subtle grain texture on the page background only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[url('/textures/grain.svg')] bg-[length:200px_200px] bg-repeat opacity-[var(--grain-opacity)]"
      />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-5 px-7 py-6">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[44px] items-center gap-1 text-[16px] font-bold text-[var(--ink)]"
          >
            <ChevronLeftIcon className="h-5 w-5" />
            <span>Back</span>
          </button>
          <CounterCircle kept={keptCount} onClick={onOpenRecap} />
        </header>

        <div className="flex flex-col gap-3 pt-2">
          {/* Small thumbnail of the analyzed photo, ~96px */}
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="The photo that could not be identified"
              className="h-24 w-24 rounded-[16px] object-cover"
            />
          )}

          <div className="flex items-start gap-3">
            <HelpCircleIcon className="mt-0.5 h-8 w-8 shrink-0 text-[var(--brand)]" />
            <div className="flex flex-col gap-1">
              <h2 className="text-[30px] font-extrabold leading-[1.12] text-[var(--ink)]">
                I couldn&apos;t tell what this is.
              </h2>
              <p className="text-[16px] leading-[1.45] text-[var(--ink-muted)]">
                Try a closer, well-lit photo. Nothing was counted.
              </p>
            </div>
          </div>
        </div>

        {/* Tips card */}
        <div className="overflow-hidden rounded-[22px] bg-[var(--surface)] shadow-[var(--shadow-card)]">
          {PHOTO_TIPS.map((tip, index) => (
            <div
              key={tip}
              className={`flex min-h-[52px] items-center gap-3 px-4 ${
                index > 0 ? "border-t border-[var(--divider)]" : ""
              }`}
            >
              <CheckIcon className="h-5 w-5 shrink-0 text-[var(--brand)]" />
              <span className="text-[15px] font-semibold text-[var(--ink)]">
                {tip}
              </span>
            </div>
          ))}
        </div>

        {/* Action block */}
        <div className="mt-auto flex flex-col gap-3 pt-6 md:mt-0">
          <button
            type="button"
            onClick={onRetry}
            className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
          >
            Try another photo
          </button>
          <p className="pb-[130px] text-center text-[12px] leading-[1.4] text-[var(--ink-muted)] md:pb-[156px]">
            AI can be wrong. Check local rules.
          </p>
        </div>
      </div>

      {/* Unified rolling hills: full viewport width, anchored to bottom (above grain layer) */}
      <HillsIllustration
        height="screen"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] w-full"
      />
    </section>
  );
}
