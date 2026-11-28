import { PhotoPicker } from "@/components/PhotoPicker";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col justify-between bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)] px-7 py-6">
      <div className="flex flex-col gap-6">
        <header className="flex items-center justify-between">
          <span className="text-[17px] font-extrabold tracking-tight text-[var(--ink)]">
            Cyclefied
          </span>
        </header>

        <section className="flex flex-col gap-2">
          <p className="text-sm font-bold text-[var(--ink-muted)]">
            Wait before you toss
          </p>
          <h1 className="text-[46px] font-extrabold leading-[1.02] text-[var(--ink)]">
            Don&apos;t throw it yet.
          </h1>
          <p className="text-[16px] leading-[1.45] text-[var(--ink-muted)]">
            Snap a photo to see whether to repair, donate, sell, recycle, or
            toss it.
          </p>
        </section>

        <PhotoPicker />
      </div>

      <p className="pt-6 text-xs leading-[1.4] text-[var(--ink-muted)]">
        Do not upload faces or personal information. Photos are processed by an
        AI service and not stored by Cyclefied.
      </p>
    </main>
  );
}
