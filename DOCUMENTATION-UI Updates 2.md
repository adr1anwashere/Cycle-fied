# UI Updates Documentation #2 (About First-Fold Entrance Choreography)

> Log of UI/UX improvements built on branch `about-page` (from `main`, tagged `v1.2.0-pre-about`).
> Presentation only — API routes, Gemini prompt, Zod schema, localStorage history math, and eval scripts are untouched.

---

## 1. `/about` Band 1 Entrance Choreography (`app/about/page.tsx`)
- Reused the pure-CSS entrance classes from `app/globals.css` (inside `@media (prefers-reduced-motion: no-preference)`) on `/about`'s first viewport so Band 1 shares the same calm arrival rhythm as Home and stays unified with the upward scroll reveals in Bands 2–5:
  - **About eyebrow + headline (*"Help every item find its next home"*):** `.home-rise-1` (`10 px` upward rise + fade over `320 ms`, `0 ms` delay).
  - **Why Cyclefied card:** `.home-rise-3` (`10 px` upward rise + fade over `320 ms`, `120 ms` delay).
- Zero new CSS or JavaScript added; under `prefers-reduced-motion: reduce`, everything renders immediately with no movement.
