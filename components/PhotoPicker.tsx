"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { CounterCircle } from "@/components/CounterCircle";
import { CameraIcon, LogoMark } from "@/components/Icons";
import { HillsIllustration } from "@/components/Illustrations";
import { NotRecognizedView } from "@/components/NotRecognizedView";
import { RecapView } from "@/components/RecapView";
import { ResultCard } from "@/components/ResultCard";
import {
  clearHistory,
  getHistorySnapshot,
  getServerHistorySnapshot,
  recordScan,
  saveHistory,
  subscribeHistory,
} from "@/lib/history";
import { OUTCOME_META } from "@/lib/outcomes";
import { resizeImageForUpload, type ResizedImageResult } from "@/lib/resizeImage";
import { SAMPLES } from "@/lib/samples";
import { RECOMMENDATIONS, type AnalyzeResult } from "@/lib/schema";

const CLIENT_REQUEST_TIMEOUT_MS = 30_000;

type AnalyzeState =
  | { status: "idle" }
  | { status: "preparing" }
  | { status: "preview"; image: ResizedImageResult }
  | { status: "loading"; image: ResizedImageResult }
  | { status: "success"; image: ResizedImageResult; result: AnalyzeResult; isSample: boolean }
  | { status: "unrecognized"; image: ResizedImageResult; message: string }
  | { status: "error"; image: ResizedImageResult | null; message: string };

export function PhotoPicker() {
  const inputId = useId();
  const [state, setState] = useState<AnalyzeState>({ status: "idle" });
  const history = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot
  );
  const [showRecap, setShowRecap] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activePreviewUrlRef = useRef<string | null>(null);

  function setPreviewUrl(nextUrl: string | null) {
    if (
      activePreviewUrlRef.current &&
      activePreviewUrlRef.current !== nextUrl
    ) {
      URL.revokeObjectURL(activePreviewUrlRef.current);
    }
    activePreviewUrlRef.current = nextUrl;
  }

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (activePreviewUrlRef.current) {
        URL.revokeObjectURL(activePreviewUrlRef.current);
      }
    };
  }, []);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setState({ status: "preparing" });

    try {
      const resized = await resizeImageForUpload(file);
      setPreviewUrl(resized.previewUrl);
      setState({ status: "preview", image: resized });
    } catch {
      setPreviewUrl(null);
      setState({
        status: "error",
        image: null,
        message: "Could not read that image. Please try a JPEG, PNG, or WebP photo.",
      });
    } finally {
      event.target.value = "";
    }
  }

  /**
   * Submit an image for analysis.
   * @param image - The resized image to submit.
   * @param isSample - When true, the result is NOT recorded in history/counter.
   */
  async function submitImage(image: ResizedImageResult, isSample = false) {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, CLIENT_REQUEST_TIMEOUT_MS);

    setState({ status: "loading", image });

    try {
      const formData = new FormData();
      formData.append("image", image.blob, "item.jpg");

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      const data: unknown = await response.json().catch(() => null);

      if (response.ok && data && typeof data === "object") {
        const result = data as AnalyzeResult;
        // Only record real scans — sample photos do NOT affect the counter.
        if (!isSample) {
          saveHistory(recordScan(history, result.item, result.recommendation));
        }
        setState({ status: "success", image, result, isSample });
        return;
      }

      const errorObj =
        data && typeof data === "object" && "error" in data
          ? (data as { error?: { code?: string; message?: string } }).error
          : undefined;

      if (response.status === 422 || errorObj?.code === "UNRECOGNIZABLE") {
        setState({
          status: "unrecognized",
          image,
          message:
            errorObj?.message ??
            "I couldn't tell what this is. Try a closer, well-lit photo.",
        });
        return;
      }

      setState({
        status: "error",
        image,
        message:
          errorObj?.message ??
          "Something went wrong analyzing that photo. Please try again.",
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        if (timedOut) {
          setState({
            status: "error",
            image,
            message: "That took too long. Please try again.",
          });
        } else {
          setState({ status: "preview", image });
        }
        return;
      }

      setState({
        status: "error",
        image,
        message: "Network error. Check your connection and try again.",
      });
    } finally {
      clearTimeout(timer);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }

  /**
   * Fetch a sample photo from /samples/, convert it to a File, run it through
   * the same resize + analyse pipeline as a real upload — but mark it as a
   * sample so the counter is not incremented.
   */
  async function handleSampleClick(path: string) {
    setState({ status: "preparing" });
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Failed to fetch sample");
      const blob = await response.blob();
      const filename = path.split("/").pop() ?? "sample.jpg";
      const file = new File([blob], filename, { type: blob.type || "image/jpeg" });
      const resized = await resizeImageForUpload(file);
      setPreviewUrl(resized.previewUrl);
      // Go straight to loading — no preview step for samples.
      await submitImage(resized, /* isSample */ true);
    } catch {
      setState({
        status: "error",
        image: null,
        message: "Could not load the sample photo. Please try again.",
      });
    }
  }

  function handleCancel() {
    abortControllerRef.current?.abort();
  }

  function handleReset() {
    abortControllerRef.current?.abort();
    setPreviewUrl(null);
    setState({ status: "idle" });
  }

  const fileInput = (
    <input
      id={inputId}
      type="file"
      accept="image/*"
      onChange={handleFileChange}
      className="sr-only"
    />
  );

  const liveRegion = (
    <div aria-live="polite" className="sr-only">
      {state.status === "preparing" && "Preparing your photo."}
      {state.status === "loading" && "Looking at your item."}
      {state.status === "success" &&
        `Recommendation ready: ${OUTCOME_META[state.result.recommendation].label} for ${state.result.item}.`}
      {state.status === "unrecognized" && state.message}
      {state.status === "error" && state.message}
    </div>
  );

  if (showRecap) {
    return (
      <>
        {fileInput}
        {liveRegion}
        <RecapView
          history={history}
          onBack={() => setShowRecap(false)}
          onResetHistory={() => clearHistory()}
        />
      </>
    );
  }

  if (state.status === "success") {
    return (
      <>
        {fileInput}
        {liveRegion}
        <ResultCard
          result={state.result}
          previewUrl={state.image.previewUrl}
          keptCount={history.kept}
          isSample={state.isSample}
          onOpenRecap={() => setShowRecap(true)}
          onReset={handleReset}
        />
      </>
    );
  }

  if (state.status === "unrecognized") {
    return (
      <>
        {fileInput}
        {liveRegion}
        <NotRecognizedView
          keptCount={history.kept}
          onOpenRecap={() => setShowRecap(true)}
          onRetry={handleReset}
          onReset={handleReset}
        />
      </>
    );
  }

  // The image to show in the photo slot: either the preview or the loading image.
  const displayImage = "image" in state ? state.image : null;
  const isLoading = state.status === "loading";
  const isPreparing = state.status === "preparing";

  // Sample card — shown on idle; hidden during loading/preview/error flows.
  const showSampleCard = state.status === "idle";

  return (
    // Full-bleed gradient — edge to edge on all widths.
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)]">
      {fileInput}
      {liveRegion}

      {/*
        Desktop two-column layout (md+):
          Left  — logo, hero copy, main button, chips, privacy note (max-w ~520px)
          Right — sample card (white/75%, rounded 24px)
        Single column on phones (unchanged).
      */}
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1040px] flex-col px-7 py-6 md:flex-row md:items-start md:gap-10">

        {/* ── LEFT / MAIN COLUMN ── */}
        <div className="flex min-h-dvh w-full flex-col gap-6 md:max-w-[480px] md:min-h-0">

          {/* Header */}
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--ink)]">
              <LogoMark className="h-[26px] w-[26px]" />
              <span className="text-[17px] font-extrabold tracking-tight">
                Cyclefied
              </span>
            </div>
            <CounterCircle
              kept={history.kept}
              onClick={() => setShowRecap(true)}
            />
          </header>

          {/* Hero copy */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold text-[var(--ink-muted)]">
              Wait before you toss
            </p>
            <h1 className="text-[46px] font-extrabold leading-[1.02] text-[var(--ink)] md:text-[52px]">
              Don&apos;t throw it yet.
            </h1>
            <p className="text-[16px] leading-[1.45] text-[var(--ink-muted)]">
              Snap a photo to see whether to repair, donate, sell, recycle, or
              toss it.
            </p>
          </div>

          {/*
            Photo slot — shown while loading or in preview state.
            The image stays in place between preview → loading → result
            (ResultCard picks it up). A shimmer overlay animates on top while loading.
          */}
          {displayImage && (
            <div className="relative overflow-hidden rounded-[24px] bg-[var(--surface-tint)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayImage.previewUrl}
                alt="Selected item preview"
                className="aspect-[16/10] max-h-[240px] w-full object-cover object-center"
              />
              {/* Shimmer overlay — only during loading */}
              {isLoading && (
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  aria-hidden="true"
                >
                  {/* Semi-transparent dark veil */}
                  <div className="absolute inset-0 bg-[var(--ink)]/30" />
                  {/* Animated sweep — skipped when reduced-motion is on */}
                  <div className="shimmer-sweep absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                  {/* Loading label centered over the photo */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="rounded-full bg-[var(--ink)]/60 px-4 py-1.5 text-[13px] font-bold text-white">
                      Looking at your item…
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action buttons — idle */}
          {state.status === "idle" && (
            <div className="flex flex-col gap-4">
              <label
                htmlFor={inputId}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    document.getElementById(inputId)?.click();
                  }
                }}
                className="flex min-h-[54px] w-full cursor-pointer select-none items-center justify-center gap-2 rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
              >
                <CameraIcon className="h-[22px] w-[22px]" />
                <span>Take or upload a photo</span>
              </label>

              <div className="flex flex-wrap gap-2" aria-label="Possible outcomes">
                {RECOMMENDATIONS.map((outcome) => (
                  <span
                    key={outcome}
                    className="inline-flex h-8 items-center rounded-full bg-white/70 px-3 text-[13px] font-bold text-[var(--ink)]"
                  >
                    {OUTCOME_META[outcome].label}
                  </span>
                ))}
              </div>

              {/* Sample row — shown inline on phones; hidden on md+ (lives in right column) */}
              <div className="md:hidden">
                <SampleRow onSampleClick={handleSampleClick} />
              </div>
            </div>
          )}

          {/* Preparing */}
          {isPreparing && (
            <div className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white opacity-75">
              Preparing photo…
            </div>
          )}

          {/* Preview */}
          {state.status === "preview" && (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => submitImage(state.image)}
                className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
              >
                Check what to do
              </button>
              <label
                htmlFor={inputId}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    document.getElementById(inputId)?.click();
                  }
                }}
                className="flex min-h-[54px] w-full cursor-pointer select-none items-center justify-center rounded-[27px] bg-white/90 px-6 text-[16px] font-bold text-[var(--ink)]"
              >
                Choose another photo
              </label>
            </div>
          )}

          {/* Loading */}
          {isLoading && (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white opacity-85"
              >
                <span>Looking at your item</span>
                <span className="inline-flex gap-1" aria-hidden="true">
                  <span className="loading-dot-1 h-1.5 w-1.5 rounded-full bg-white" />
                  <span className="loading-dot-2 h-1.5 w-1.5 rounded-full bg-white" />
                  <span className="loading-dot-3 h-1.5 w-1.5 rounded-full bg-white" />
                </span>
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex min-h-[44px] w-full items-center justify-center rounded-[27px] bg-white/70 px-6 text-[16px] font-bold text-[var(--ink)]"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Error */}
          {state.status === "error" && (
            <div className="flex flex-col gap-3">
              <div className="rounded-[20px] bg-white/90 p-4 text-[16px] font-semibold text-[var(--ink)] shadow-[0_2px_12px_rgba(31,42,90,0.08)]">
                {state.message}
              </div>
              {state.image && (
                <button
                  type="button"
                  onClick={() => submitImage(state.image!)}
                  className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white"
                >
                  Try again
                </button>
              )}
              <label
                htmlFor={inputId}
                tabIndex={0}
                role="button"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    document.getElementById(inputId)?.click();
                  }
                }}
                className="flex min-h-[54px] w-full cursor-pointer select-none items-center justify-center rounded-[27px] bg-white/90 px-6 text-[16px] font-bold text-[var(--ink)]"
              >
                Choose another photo
              </label>
              <button
                type="button"
                onClick={handleReset}
                className="flex min-h-[44px] w-full items-center justify-center text-[15px] font-bold text-[var(--ink-muted)]"
              >
                Start over
              </button>
            </div>
          )}

          {/*
            Privacy note: sits in the left column, above the hills.
            A wrapper div carries the spacer (pb-[220px]) so the pill itself
            is only as tall as its two lines of text.
          */}
          <div className="mt-auto pb-[220px] pt-6 md:pb-10">
            <p className="inline-block rounded-2xl bg-white/75 px-3 py-2 text-[12px] leading-[1.4] text-[var(--ink-muted)]">
              Do not upload faces or personal information. Photos are sent to
              Google Gemini (free tier) for analysis and are not stored by
              Cyclefied.
            </p>
          </div>
        </div>

        {/* ── RIGHT COLUMN (desktop only) — sample card ── */}
        {showSampleCard && (
          <div className="hidden md:flex md:flex-1 md:items-start md:pt-[72px]">
            {/* White/75% card, rounded 24px, soft shadow */}
            <div className="w-full rounded-[24px] bg-white/75 p-5 shadow-[0_2px_12px_rgba(31,42,90,0.08)]">
              <SampleRow onSampleClick={handleSampleClick} />
            </div>
          </div>
        )}
      </div>

      {/* Hills: full viewport width, anchored to bottom. 180 px on phones, 240 px on md+ */}
      <HillsIllustration className="pointer-events-none absolute inset-x-0 bottom-0 h-[180px] w-full md:h-[240px]" />
    </section>
  );
}

// ─── SampleRow component ────────────────────────────────────────────────────

interface SampleRowProps {
  onSampleClick: (path: string) => void;
}

function SampleRow({ onSampleClick }: SampleRowProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] font-bold text-[var(--ink-muted)]">
        No item handy? Try a sample
      </p>
      <div className="flex gap-3">
        {SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            aria-label={`Try sample: ${sample.label}`}
            onClick={() => onSampleClick(sample.path)}
            className="flex flex-1 flex-col items-center gap-1.5 rounded-[16px] border-2 border-transparent transition hover:border-[var(--brand)] focus-visible:border-[var(--brand)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sample.path}
              alt={sample.alt}
              width={96}
              height={96}
              className="h-24 w-full rounded-[14px] object-cover"
            />
            <span className="text-[12px] font-bold text-[var(--ink)]">
              {sample.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
