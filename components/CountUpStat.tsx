"use client";

import { useEffect, useRef, useState } from "react";

interface CountUpStatProps {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
}

/**
 * Counts up smoothly from 0 to `target` once when scrolled into view.
 * Renders the real target value during SSR and under prefers-reduced-motion.
 */
export function CountUpStat({
  target,
  decimals = 0,
  prefix = "",
  suffix = "",
  durationMs = 550,
}: CountUpStatProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<string>(
    `${prefix}${target.toFixed(decimals)}${suffix}`
  );
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimatedRef.current) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (hasAnimatedRef.current) return;
        if (!entries.some((entry) => entry.isIntersecting)) return;

        hasAnimatedRef.current = true;
        observer.disconnect();

        const start = performance.now();
        const step = (now: number) => {
          const elapsed = now - start;
          const progress = Math.min(1, elapsed / durationMs);
          // Smooth cubic ease-out so numbers settle calmly onto the real stat
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = target * eased;
          setDisplay(`${prefix}${current.toFixed(decimals)}${suffix}`);

          if (progress < 1) {
            rafId = requestAnimationFrame(step);
          } else {
            setDisplay(`${prefix}${target.toFixed(decimals)}${suffix}`);
          }
        };

        rafId = requestAnimationFrame(step);
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, decimals, prefix, suffix, durationMs]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}
