# UI Updates Documentation #4 (Your Impact Screen Animations)

> Log of UI/UX improvements built on branch `about-page` (from `main`, tagged `v1.2.0-pre-about`).
> Presentation only — API routes, Gemini prompt, Zod schema, localStorage history math, and eval scripts are untouched.

---

## 1. Donut Ring Sweep & Count-Ups (`components/DonutChart.tsx`, `components/RecapView.tsx`)
- **`DonutChart` ring draw-in:** Each outcome segment now animates its `stroke-dasharray` smoothly from `0` to its computed arc length over `550 ms` (`ease-out`) on mount (instant under `prefers-reduced-motion`).
- **Number count-ups:** Reused `CountUpStat` (`550 ms`, `tabular-nums`) for both the donut's center count (`kept > 0`) and the steered-away percentage stat (`{percent}%`).
- **Staggered card entrance:** Added `.home-rise-1` to the **Your impact** header, `.home-rise-3` (`120 ms`) to the left donut card, and `.home-rise-3` (`160 ms`) to the right **Recently kept out** and **Reset** cards.
