"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { CounterCircle } from "@/components/CounterCircle";
import { CameraIcon, CheckIcon, LogoMark, MapPinIcon } from "@/components/Icons";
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  function openFilePicker() {
    fileInputRef.current?.click();
  }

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
      await submitImage(resized, true);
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
      ref={fileInputRef}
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
      {state.status === "loading" && "Looking at your item..."}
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
          previewUrl={"image" in state ? state.image.previewUrl : undefined}
          keptCount={history.kept}
          onOpenRecap={() => setShowRecap(true)}
          onRetry={openFilePicker}
          onReset={handleReset}
        />
      </>
    );
  }

  // Preview & Loading states use the same two-column Result-style geometry on desktop
  // so the photo does not jump or reload when the result arrives.
  if (state.status === "preview" || state.status === "loading") {
    const isLoading = state.status === "loading";
    return (
      <section className="relative w-full overflow-hidden bg-[var(--surface)]">
        {fileInput}
        {liveRegion}

        <div className="mx-auto w-full max-w-[1040px] px-7 pt-6">
          <header className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-1 text-[16px] font-bold text-[var(--ink)]"
            >
              <span>Back</span>
            </button>
            <CounterCircle
              kept={history.kept}
              onClick={() => setShowRecap(true)}
            />
          </header>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-7 pb-6 pt-4 md:flex-row md:items-start md:gap-10">
          {/* Left column: same position/dimensions as ResultCard photo */}
          <div className="w-full md:sticky md:top-6 md:max-w-[480px] md:shrink-0">
            <div className="relative overflow-hidden rounded-[24px] bg-[var(--surface-tint)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={state.image.previewUrl}
                alt="Selected item preview"
                className="aspect-[16/10] w-full object-cover object-center md:aspect-auto md:max-h-[440px]"
              />
              {isLoading && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div className="absolute inset-0 bg-[var(--ink)]/30" />
                  <div className="shimmer-sweep absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="rounded-full bg-[var(--ink)]/70 px-4 py-1.5 text-[13px] font-bold text-white">
                      Looking at your item...
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right column: controls */}
          <div className="flex w-full flex-col gap-5 md:pt-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-[24px] font-extrabold leading-[1.2] text-[var(--ink)]">
                {isLoading ? "Looking at your item..." : "Ready to check"}
              </h2>
              <p className="text-[15px] leading-[1.45] text-[var(--ink-muted)]">
                {isLoading
                  ? "Finding the best way to keep this out of the trash."
                  : "We will suggest whether to repair, donate, sell, recycle, or toss it."}
              </p>
            </div>

            {state.status === "preview" && (
              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => submitImage(state.image)}
                  className="flex min-h-[56px] w-full items-center justify-center rounded-[28px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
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
                      openFilePicker();
                    }
                  }}
                  className="flex min-h-[54px] w-full cursor-pointer select-none items-center justify-center rounded-[27px] border-2 border-[var(--ink)] px-6 text-[16px] font-bold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-white"
                >
                  Choose another photo
                </label>
              </div>
            )}

            {isLoading && (
              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-[28px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white opacity-85"
                >
                  <span>Looking at your item...</span>
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="loading-dot-1 h-1.5 w-1.5 rounded-full bg-white" />
                    <span className="loading-dot-2 h-1.5 w-1.5 rounded-full bg-white" />
                    <span className="loading-dot-3 h-1.5 w-1.5 rounded-full bg-white" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-[27px] bg-[var(--surface-tint)] px-6 text-[16px] font-bold text-[var(--ink)]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  const isPreparing = state.status === "preparing";
  const isError = state.status === "error";

  // Centered single-column view for Error and Preparing states
  if (isError || isPreparing) {
    return (
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)]">
        {/* Subtle grain texture on the page background only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[url('/textures/grain.svg')] bg-[length:200px_200px] bg-repeat opacity-[0.055]"
        />
        {fileInput}
        {liveRegion}

        <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[520px] flex-col gap-6 px-7 py-6">
          <header className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 text-[var(--ink)]"
            >
              <LogoMark className="h-[26px] w-[26px]" />
              <span className="font-display text-[17px] font-extrabold">
                Cyclefied
              </span>
            </button>
            <CounterCircle
              kept={history.kept}
              onClick={() => setShowRecap(true)}
            />
          </header>

          {isPreparing && (
            <div className="my-auto flex flex-col gap-4 pb-[180px] md:pb-[240px]">
              <div className="flex min-h-[56px] w-full items-center justify-center rounded-[28px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white opacity-75">
                Preparing photo...
              </div>
            </div>
          )}

          {state.status === "error" && (
            <div className="my-auto flex flex-col gap-4 pb-[180px] md:pb-[240px]">
              {state.image && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={state.image.previewUrl}
                  alt="Photo that failed to analyze"
                  className="h-24 w-24 rounded-[16px] object-cover"
                />
              )}
              <div className="rounded-[20px] bg-white/90 p-4 text-[16px] font-semibold text-[var(--ink)] shadow-[var(--shadow-card)]">
                {state.message}
              </div>
              {state.image && (
                <button
                  type="button"
                  onClick={() => submitImage(state.image!)}
                  className="flex min-h-[56px] w-full items-center justify-center rounded-[28px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white"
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
                    openFilePicker();
                  }
                }}
                className="flex min-h-[54px] w-full cursor-pointer select-none items-center justify-center rounded-[27px] bg-white/90 px-6 text-[16px] font-bold text-[var(--ink)]"
              >
                Choose another photo
              </label>
            </div>
          )}
        </div>

        <HillsIllustration className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[180px] w-full md:h-[240px]" />
      </section>
    );
  }

  // Idle Home screen
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)]">
      {/* Subtle grain texture on the page background only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[url('/textures/grain.svg')] bg-[length:200px_200px] bg-repeat opacity-[0.055]"
      />
      {fileInput}
      {liveRegion}

      {/*
        Desktop layout (md+): max-width 1040px centered container.
        Top: Header spanning full width (logo left, counter right).
        Middle: Two flexible columns (gap 64px), balanced vertically above the hills.
        Bottom: Centered "How it works" pills + centered privacy pill (~520px), above hills.
      */}
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1040px] flex-col px-7 py-6">
        {/* Header: full container width */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--ink)]">
            <LogoMark className="h-[26px] w-[26px]" />
            <span className="font-display text-[17px] font-extrabold">
              Cyclefied
            </span>
          </div>
          <CounterCircle
            kept={history.kept}
            onClick={() => setShowRecap(true)}
          />
        </header>

        {/* Vertically balanced main area above the hills */}
        <div className="flex flex-1 flex-col justify-between gap-6 pt-6 md:justify-center md:gap-8 md:pb-[200px] md:pt-8">
          {/* Two columns on md+: left ~520px, right fills rest */}
          <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,520px)_minmax(0,1fr)] md:items-start md:gap-16">
            {/* ── LEFT COLUMN ── */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <p className="text-[14px] font-semibold text-[var(--ink-muted)] md:text-[16px]">
                  Wait before you toss
                </p>
                <h1 className="font-display text-[40px] font-extrabold leading-[1.04] text-[var(--ink)] sm:text-[46px] md:text-[60px]">
                  Don&apos;t throw it yet.
                </h1>
                <p className="text-[16px] leading-[1.45] text-[var(--ink-muted)] md:text-[17px]">
                  Snap a photo to see whether to repair, donate, sell, recycle,
                  or toss it.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <label
                  htmlFor={inputId}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openFilePicker();
                    }
                  }}
                  className="flex min-h-[56px] w-full cursor-pointer select-none items-center justify-center gap-2 rounded-[28px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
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

                {/* Sample row inline on phones */}
                <div className="pt-2 md:hidden">
                  <SampleRow onSampleClick={handleSampleClick} />
                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN (desktop only) — sample card ── */}
            <div className="hidden md:block">
              <div
                className="w-full rounded-[24px] p-[22px] shadow-[var(--shadow-card)]"
                style={{ backgroundColor: "rgba(255,255,255,0.72)" }}
              >
                <SampleRow onSampleClick={handleSampleClick} />
              </div>
            </div>
          </div>

          {/* Centered footer area below the two columns: "How it works" + privacy pill */}
          <div className="flex flex-col items-center gap-4 pb-[180px] md:pb-0">
            <div
              className="flex flex-wrap items-center justify-center gap-2"
              aria-label="How Cyclefied works"
            >
              <div className="flex h-10 items-center gap-1.5 rounded-full bg-white/70 px-3.5">
                <CameraIcon className="h-4 w-4 text-[var(--ink)]" aria-hidden="true" />
                <span className="text-[13px] font-bold text-[var(--ink)]">
                  Snap a photo
                </span>
              </div>
              <div className="flex h-10 items-center gap-1.5 rounded-full bg-white/70 px-3.5">
                <CheckIcon className="h-4 w-4 text-[var(--ink)]" aria-hidden="true" />
                <span className="text-[13px] font-bold text-[var(--ink)]">
                  Get one clear answer
                </span>
              </div>
              <div className="flex h-10 items-center gap-1.5 rounded-full bg-white/70 px-3.5">
                <MapPinIcon className="h-4 w-4 text-[var(--ink)]" aria-hidden="true" />
                <span className="text-[13px] font-bold text-[var(--ink)]">
                  Find a place nearby
                </span>
              </div>
            </div>

            <div className="w-full max-w-[520px]">
              <p className="rounded-2xl bg-white/75 px-3 py-2 text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
                Do not upload faces or personal information. Photos are sent to
                Google Gemini (free tier) for analysis and are not stored by
                Cyclefied.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hills: full viewport width, anchored to bottom (above grain layer). 180px phone, 240px md+ */}
      <HillsIllustration className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[180px] w-full md:h-[240px]" />
    </section>
  );
}

// ─── SampleRow ──────────────────────────────────────────────────────────────

interface SampleRowProps {
  onSampleClick: (path: string) => void;
}

function SampleRow({ onSampleClick }: SampleRowProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] font-bold text-[var(--ink-muted)]">
        No item handy? Try a sample
      </p>
      <div className="grid grid-cols-3 gap-3">
        {SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            aria-label={`Try sample: ${sample.label}`}
            onClick={() => onSampleClick(sample.path)}
            className="flex flex-col items-center gap-1.5 rounded-[16px] border-2 border-transparent p-1 transition hover:border-[var(--brand)] focus-visible:border-[var(--brand)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sample.path}
              alt={sample.alt}
              width={112}
              height={112}
              className="aspect-square w-full max-w-[112px] rounded-[16px] object-cover"
            />
            <span className="text-[13px] font-bold text-[var(--ink)]">
              {sample.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
