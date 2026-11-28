"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { AnalyzeResult } from "@/lib/schema";
import { resizeImageForUpload, type ResizedImageResult } from "@/lib/resizeImage";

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

    // Show immediate feedback while resizing large phone photos.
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

    // Immediate feedback within 100 ms of submit.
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
        setState({
          status: "success",
          image,
          result: data as AnalyzeResult,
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
          // User cancelled manually: return cleanly to preview.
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

  const previewImage = "image" in state ? state.image : null;

  return (
    <div className="flex flex-col gap-5">
      <input
        id={inputId}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
      />

      <div aria-live="polite" className="sr-only">
        {state.status === "preparing" && "Preparing your photo."}
        {state.status === "loading" && "Looking at your item."}
        {state.status === "success" && "Recommendation ready."}
        {state.status === "unrecognized" && state.message}
        {state.status === "error" && state.message}
      </div>

      {previewImage && (
        <div className="overflow-hidden rounded-[24px] bg-[var(--surface-tint)] shadow-[0_2px_12px_rgba(31,42,90,0.08)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewImage.previewUrl}
            alt="Selected item preview"
            className="h-56 w-full object-contain bg-[var(--surface)]"
          />
          <p className="px-4 py-2 text-xs text-[var(--ink-muted)]">
            Resized for upload: {previewImage.width} × {previewImage.height} px (
            {Math.round(previewImage.blob.size / 1024)} KB)
          </p>
        </div>
      )}

      {state.status === "idle" && (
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
          className="flex min-h-[54px] w-full cursor-pointer select-none items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white transition active:brightness-95"
        >
          Take or upload a photo
        </label>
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
            className="flex min-h-[54px] w-full cursor-pointer select-none items-center justify-center rounded-[27px] bg-[var(--surface-tint)] px-6 text-[16px] font-bold text-[var(--ink)]"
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
            className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white opacity-75"
          >
            Looking at your item...
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="flex min-h-[44px] w-full items-center justify-center rounded-[27px] px-6 text-[16px] font-bold text-[var(--ink)]"
          >
            Cancel
          </button>
        </div>
      )}

      {state.status === "success" && (
        <div className="flex flex-col gap-4">
          <div className="rounded-[20px] bg-[var(--surface-tint)] p-4">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.06em] text-[var(--brand)]">
              Phase 3 Raw JSON Output
            </p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-words text-xs text-[var(--ink)]">
              {JSON.stringify(state.result, null, 2)}
            </pre>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="flex min-h-[54px] w-full items-center justify-center rounded-[27px] bg-[var(--brand)] px-6 text-[17px] font-bold text-white"
          >
            Try another item
          </button>
        </div>
      )}

      {(state.status === "unrecognized" || state.status === "error") && (
        <div className="flex flex-col gap-3">
          <div className="rounded-[20px] bg-[var(--surface-tint)] p-4 text-[16px] font-semibold text-[var(--ink)]">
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
            className="flex min-h-[54px] w-full cursor-pointer select-none items-center justify-center rounded-[27px] bg-[var(--surface-tint)] px-6 text-[16px] font-bold text-[var(--ink)]"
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
    </div>
  );
}
