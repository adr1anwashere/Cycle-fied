import { CounterCircle } from "@/components/CounterCircle";
import { CheckIcon } from "@/components/Icons";
import { PageShell } from "@/components/PageShell";
import { BackButton, CreamCard, PRIMARY_BUTTON_CLASS } from "@/components/ui";

interface NotRecognizedViewProps {
  /** Preview URL of the analyzed photo — shown as a 96 px thumbnail */
  previewUrl?: string;
  keptCount: number;
  onOpenRecap: () => void;
  onRetry: () => void;
  onReset: () => void;
}

const PHOTO_TIPS = [
  "Center one item in the frame",
  "Show the whole item in good light",
  "Remove clutter from the background",
];

/** Not-recognized screen (ui-upgrade-v2.md §5.4). */
export function NotRecognizedView({
  previewUrl,
  keptCount,
  onOpenRecap,
  onRetry,
  onReset,
}: NotRecognizedViewProps) {
  return (
    <PageShell
      headerLeft={<BackButton onClick={onReset} />}
      headerRight={
        <CounterCircle kept={keptCount} onClick={onOpenRecap} ringTone="ink" />
      }
      hillsHeight="screen"
      contentClassName="justify-center py-4"
    >
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-5">
        {/* Thumbnail + screen title (stacked on phones, inline row on desktop) */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="The photo that could not be identified"
              className="h-24 w-24 shrink-0 rounded-[16px] object-cover shadow-[var(--shadow-card)]"
            />
          )}
          <h2 className="text-[26px] font-extrabold leading-[1.15] text-[var(--ink)] [text-wrap:balance] md:text-[30px]">
            I couldn&rsquo;t tell what this is
          </h2>
        </div>

        {/* All body text, tips, action button, and disclaimer live inside CreamCard (§3.3) */}
        <CreamCard className="flex flex-col gap-4 p-5 md:p-6">
          <p className="text-[15px] leading-[1.45] text-[var(--ink-muted)] md:text-[16px]">
            Nothing was counted. Try again with a clearer photo.
          </p>

          <div className="divide-y divide-[var(--divider)] border-y border-[var(--divider)]">
            {PHOTO_TIPS.map((tip) => (
              <div
                key={tip}
                className="flex min-h-[48px] items-center gap-3 py-2"
              >
                <CheckIcon className="h-5 w-5 shrink-0 text-[var(--brand)]" />
                <span className="text-[15px] font-semibold text-[var(--ink)]">
                  {tip}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <button
              type="button"
              onClick={onRetry}
              className={PRIMARY_BUTTON_CLASS}
            >
              Try another photo
            </button>
            <p className="text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
              AI can be wrong. Check local rules.
            </p>
          </div>
        </CreamCard>
      </div>
    </PageShell>
  );
}
