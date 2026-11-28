import { CounterCircle } from "@/components/CounterCircle";
import {
  CheckIcon,
  ChevronLeftIcon,
  HelpCircleIcon,
} from "@/components/Icons";
import { ForestIllustration } from "@/components/Illustrations";

interface NotRecognizedViewProps {
  keptCount: number;
  onOpenRecap: () => void;
  onRetry: () => void;
  onReset: () => void;
}

const PHOTO_TIPS = [
  "Center one item in the frame",
  "Use bright, even lighting",
  "Avoid glare or heavy blur",
];

export function NotRecognizedView({
  keptCount,
  onOpenRecap,
  onRetry,
  onReset,
}: NotRecognizedViewProps) {
  return (
    <section className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[var(--surface)] to-[var(--mint-soft)] px-7 py-6">
      <div className="relative z-10 flex flex-col gap-5">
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

        <div className="flex flex-col gap-2 pt-2">
          <HelpCircleIcon className="h-10 w-10 text-[var(--brand)]" />
          <h2 className="text-[30px] font-extrabold leading-[1.12] text-[var(--ink)]">
            I couldn&apos;t tell what this is.
          </h2>
          <p className="text-[16px] leading-[1.45] text-[var(--ink-muted)]">
            Try a closer, well-lit photo. Nothing was counted.
          </p>
        </div>

        <div className="overflow-hidden rounded-[22px] bg-[var(--surface)] shadow-[0_2px_12px_rgba(31,42,90,0.08)]">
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
      </div>

      <div className="relative z-10 flex flex-col gap-3 pt-8">
        <button
          type="button"
          onClick={onRetry}
          className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
        >
          Try another photo
        </button>
        <p className="text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
          AI can be wrong. Check local rules.
        </p>
      </div>

      <ForestIllustration className="pointer-events-none absolute inset-x-0 bottom-0 h-[200px] w-full" />
    </section>
  );
}
