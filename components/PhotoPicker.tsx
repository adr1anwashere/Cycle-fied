"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { CounterCircle } from "@/components/CounterCircle";
import { DescentBackdrop, type DescentStage } from "@/components/DescentBackdrop";
import { CameraIcon, LockIcon } from "@/components/Icons";
import { NotRecognizedView } from "@/components/NotRecognizedView";
import { PageShell } from "@/components/PageShell";
import { RecapView } from "@/components/RecapView";
import { ResultCard } from "@/components/ResultCard";
import {
  BackButton,
  BrandHeaderMark,
  CreamCard,
  OutcomeLegend,
  PhotoFrame,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "@/components/ui";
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
import type { AnalyzeResult } from "@/lib/schema";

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

  const stage: DescentStage = showRecap
    ? "impact"
    : state.status === "success" ||
        state.status === "unrecognized" ||
        state.status === "error"
      ? "result"
      : state.status === "preview" || state.status === "loading"
        ? "ready"
        : "home";

  function renderScreen() {
    if (showRecap) {
      return (
        <RecapView
          history={history}
          onBack={() => setShowRecap(false)}
          onResetHistory={() => clearHistory()}
        />
      );
    }

    if (state.status === "success") {
      return (
        <ResultCard
          result={state.result}
          previewUrl={state.image.previewUrl}
          keptCount={history.kept}
          isSample={state.isSample}
          onOpenRecap={() => setShowRecap(true)}
          onReset={handleReset}
        />
      );
    }

    if (state.status === "unrecognized") {
      return (
        <NotRecognizedView
          previewUrl={"image" in state ? state.image.previewUrl : undefined}
          keptCount={history.kept}
          onOpenRecap={() => setShowRecap(true)}
          onRetry={openFilePicker}
          onReset={handleReset}
        />
      );
    }

    // Ready to check & Loading states share exact PageShell + PhotoFrame + CreamCard geometry as Result
    // so the photo does not jump between screens (ui-upgrade-v2.md §3.7, §3.8, §5.2).
    if (state.status === "preview" || state.status === "loading") {
      const isLoading = state.status === "loading";
      return (
        <PageShell
          headerLeft={<BackButton onClick={handleReset} />}
          headerRight={
            <CounterCircle
              kept={history.kept}
              onClick={() => setShowRecap(true)}
              ringTone="ink"
            />
          }
          hillsHeight="screen"
        >
          <div className="flex flex-col gap-4 pt-3 md:grid md:grid-cols-[minmax(0,480px)_minmax(0,1fr)] md:items-start md:gap-[56px] md:pt-6">
            {/* Left column: tilted white photo frame matching ResultCard */}
            <div className="w-full md:sticky md:top-6">
              <PhotoFrame
                src={state.image.previewUrl}
                alt="Selected item preview"
                imgClassName="h-[170px] md:h-[390px]"
                overlay={
                  isLoading ? (
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                      <div className="absolute inset-0 bg-[var(--ink)]/30" />
                      <div className="shimmer-sweep absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="rounded-full bg-[var(--ink)]/75 px-4 py-1.5 text-[13px] font-bold text-white">
                          Looking at your item...
                        </span>
                      </div>
                    </div>
                  ) : undefined
                }
              />
            </div>

            {/* Right column: cream card with Ready / Loading controls */}
            <CreamCard className="flex w-full flex-col gap-4 p-[16px_18px] md:gap-5 md:p-[26px_28px]">
              <div className="flex flex-col gap-1.5">
                <h2 className="text-[22px] font-extrabold leading-[1.2] text-[var(--ink)] md:text-[28px]">
                  {isLoading ? "Looking at your item..." : "Ready to check"}
                </h2>
                <p className="text-[15px] leading-[1.45] text-[var(--ink-muted)] [text-wrap:balance] md:text-[16px]">
                  {isLoading
                    ? "Finding the best way to keep this out of the trash."
                    : "We\u2019ll suggest whether to repair, donate, sell, recycle, or toss it."}
                </p>
              </div>

              {state.status === "preview" && (
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => submitImage(state.image)}
                    className={PRIMARY_BUTTON_CLASS}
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
                    className={`${SECONDARY_BUTTON_CLASS} cursor-pointer select-none`}
                  >
                    Choose another photo
                  </label>
                </div>
              )}

              {isLoading && (
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className={`${PRIMARY_BUTTON_CLASS} opacity-85`}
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
                    className={SECONDARY_BUTTON_CLASS}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </CreamCard>
          </div>
        </PageShell>
      );
    }

    const isPreparing = state.status === "preparing";
    const isError = state.status === "error";

    // Preparing & Error states follow the Not-recognized centered 520 px CreamCard layout (§3.7, §5.4)
    if (isError || isPreparing) {
      return (
        <PageShell
          headerLeft={<BackButton onClick={handleReset} />}
          headerRight={
            <CounterCircle
              kept={history.kept}
              onClick={() => setShowRecap(true)}
              ringTone={isError ? "ink" : "brand"}
            />
          }
          hillsHeight="screen"
          contentClassName="justify-center py-4"
        >
          {isPreparing && (
            <CreamCard className="mx-auto flex w-full max-w-[520px] flex-col gap-4 p-5 md:p-6">
              <div className={`${PRIMARY_BUTTON_CLASS} opacity-75`}>
                Preparing photo...
              </div>
            </CreamCard>
          )}

          {state.status === "error" && (
            <div className="mx-auto flex w-full max-w-[520px] flex-col gap-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
                {state.image && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={state.image.previewUrl}
                    alt="Photo that failed to analyze"
                    className="h-24 w-24 shrink-0 rounded-[16px] object-cover shadow-[var(--shadow-card)]"
                  />
                )}
                <h2 className="text-[26px] font-extrabold leading-[1.15] text-[var(--ink)] [text-wrap:balance] md:text-[30px]">
                  Couldn&rsquo;t check this photo
                </h2>
              </div>

              <CreamCard className="flex flex-col gap-4 p-5 md:p-6">
                <p className="text-[16px] font-semibold leading-[1.45] text-[var(--ink)]">
                  {state.message}
                </p>

                <div className="flex flex-col gap-3">
                  {state.image ? (
                    <>
                      <button
                        type="button"
                        onClick={() => submitImage(state.image!)}
                        className={PRIMARY_BUTTON_CLASS}
                      >
                        Try again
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
                        className={`${SECONDARY_BUTTON_CLASS} cursor-pointer select-none`}
                      >
                        Choose another photo
                      </label>
                    </>
                  ) : (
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
                      className={`${PRIMARY_BUTTON_CLASS} cursor-pointer select-none`}
                    >
                      Try again
                    </label>
                  )}
                  <p className="text-center text-[12px] leading-[1.4] text-[var(--ink-muted)]">
                    AI can be wrong. Check local rules.
                  </p>
                </div>
              </CreamCard>
            </div>
          )}
        </PageShell>
      );
    }

    // Idle Home screen (ui-upgrade-v2.md §5.1)
    return (
      <PageShell
        headerLeft={<BrandHeaderMark />}
        headerRight={
          <CounterCircle kept={history.kept} onClick={() => setShowRecap(true)} />
        }
        hillsHeight="home"
        contentClassName="justify-center py-6 md:py-8"
      >
        {/* Two columns on md+: left ~520 px, right fills rest, gap 64 px */}
        <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,520px)_minmax(0,1fr)] md:items-center md:gap-16">
          {/* ── LEFT COLUMN ── */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3">
              <h1 className="font-display text-[44px] font-extrabold leading-[1.04] text-[var(--ink)] md:text-[60px]">
                Don&rsquo;t throw
                <br />
                it yet.
              </h1>
              <p className="max-w-[440px] text-[16px] leading-[1.45] text-[var(--ink-muted)] [text-wrap:balance] md:text-[17px]">
                Snap a photo, get one clear answer, and find a place nearby.
              </p>
            </div>

            <div className="flex flex-col gap-3.5">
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
                className={`${PRIMARY_BUTTON_CLASS} cursor-pointer select-none`}
              >
                <CameraIcon className="h-[22px] w-[22px] shrink-0" />
                <span>Take or upload a photo</span>
              </label>

              <OutcomeLegend />

              <p className="flex items-start gap-2 text-[12px] leading-[1.4] text-[var(--ink-muted)]">
                <LockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Do not upload faces or personal information. Photos are sent to
                  Google Gemini (free tier) for analysis and are not stored by
                  Cyclefied.
                </span>
              </p>

              {/* Quiet entry point to the About page (keeps the header uncluttered) */}
              <Link
                href="/about"
                className="-mt-2 inline-flex min-h-[44px] items-center self-start text-[13px] font-bold text-[var(--ink)] underline underline-offset-4 transition hover:text-[var(--brand)]"
              >
                About &amp; privacy
              </Link>
            </div>
          </div>

          {/* ── RIGHT COLUMN (desktop) / below privacy note (phone) — sample card ── */}
          <CreamCard className="p-4 md:p-[22px]">
            <SampleRow onSampleClick={handleSampleClick} />
          </CreamCard>
        </div>
      </PageShell>
    );
  }

  return (
    <div className="relative min-h-dvh w-full overflow-hidden">
      <DescentBackdrop stage={stage} />
      {fileInput}
      {liveRegion}
      <div className="relative z-10">{renderScreen()}</div>
    </div>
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
              width={132}
              height={132}
              className="aspect-square w-full max-w-[96px] rounded-[16px] object-cover md:max-w-[132px]"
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
