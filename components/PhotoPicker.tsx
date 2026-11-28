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
import { RECOMMENDATIONS, type AnalyzeResult } from "@/lib/schema";

const CLIENT_REQUEST_TIMEOUT_MS = 30_000;

type AnalyzeState =
  | { status: "idle" }
  | { status: "preparing" }
  | { status: "preview"; image: ResizedImageResult }
  | { status: "loading"; image: ResizedImageResult }
  | { status: "success"; image: ResizedImageResult; result: AnalyzeResult }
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

  async function submitImage(image: ResizedImageResult) {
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
        saveHistory(recordScan(history, result.item, result.recommendation));
        setState({
          status: "success",
          image,
          result,
        });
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

  const previewImage = "image" in state ? state.image : null;

  return (
    // Full-bleed gradient wrapper — the background now fills the whole viewport width.
    // On desktop the gradient stretches edge-to-edge; content stays in a centered 480 px column.
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[var(--sky)] via-[var(--mint)] to-[var(--mint-soft)]">
      {fileInput}
      {liveRegion}

      {/* Centered content column — max 480 px on mobile, 520 px on md+ */}
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-6 px-7 py-6 md:max-w-[520px]">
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

        <div className="flex flex-col gap-2">
          <p className="text-sm font-bold text-[var(--ink-muted)]">
            Wait before you toss
          </p>
          {/* Hero headline: slightly larger on wide screens */}
          <h1 className="text-[46px] font-extrabold leading-[1.02] text-[var(--ink)] md:text-[52px]">
            Don&apos;t throw it yet.
          </h1>
          <p className="text-[16px] leading-[1.45] text-[var(--ink-muted)]">
            Snap a photo to see whether to repair, donate, sell, recycle, or
            toss it.
          </p>
        </div>

        {previewImage && (
          <div className="overflow-hidden rounded-[24px] bg-[var(--surface)] shadow-[0_2px_12px_rgba(31,42,90,0.08)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImage.previewUrl}
              alt="Selected item preview"
              className="h-48 w-full object-contain bg-[var(--surface)]"
            />
            <p className="border-t border-[var(--divider)] px-4 py-2 text-xs text-[var(--ink-muted)]">
              Ready: {previewImage.width} × {previewImage.height} px (
              {Math.round(previewImage.blob.size / 1024)} KB)
            </p>
          </div>
        )}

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
          </div>
        )}

        {state.status === "preparing" && (
          <div className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white opacity-75">
            Preparing photo...
          </div>
        )}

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

        {state.status === "loading" && (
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

        {/* Privacy note sits ABOVE the hills, inside the scrollable content column.
            pb-[216px] pushes the column bottom above the 200 px illustration
            so the note is never covered by the trees. */}
        <p className="mt-auto pb-[216px] pt-6 rounded-2xl bg-white/75 px-3 py-2 text-[12px] leading-[1.4] text-[var(--ink-muted)]">
          Do not upload faces or personal information. Photos are sent to Google
          Gemini (free tier) for analysis and are not stored by Cyclefied.
        </p>
      </div>

      {/* Hills: positioned at the very bottom of the section, full viewport width */}
      <HillsIllustration className="pointer-events-none absolute inset-x-0 bottom-0 h-[200px] w-full" />
    </section>
  );
}
