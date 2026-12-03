# UI Updates Documentation (Post-v2 Polish & About Page)

> Log of UI/UX improvements built on branch `about-page` (from `main`, tagged `v1.2.0-pre-about`).
> Presentation only — API routes, Gemini prompt, Zod schema, localStorage history math, and eval scripts are untouched.

---

## 1. Static `/about` Scroll Story (`app/about/page.tsx`, `components/ScrollReveal.tsx`)
- Added a static `/about` route structured as a single-column (`680 px`) story descending through Cyclefied's sky gradient and four hill greens separated by full-bleed rolling SVG dividers (`BandDivider` with `-mb-px` to prevent subpixel seams):
  1. **Band 1 (Sky gradient, `min-h-[88dvh]`):** `Back` link to `/`, headline, and **Why Cyclefied** card framed above the fold.
  2. **Band 2 (`#CDEFC8`):** **How it works** (3 steps).
  3. **Band 3 (`#8FD6A0`):** **How well it works** (Phase 10 metrics: `89%` steered away, `87%` reasonable, `1.92 s` median, `5 of 5` testers).
  4. **Band 4 (`#4FA77F`):** **Privacy** (matching verified Gemini free-tier terms in `NOTES.md`).
  5. **Band 5 (`#1F5C58`):** **What it can't do** + footer card linking to **Arbiter Hacks V1**, **GitHub**, and **MIT License**.
- Added `ScrollReveal` (`IntersectionObserver`, `opacity` + `18 px` rise over `420 ms`, stays visible once revealed, instant under `prefers-reduced-motion`).

---

## 2. `CounterCircle` 2-Option Menu (`components/CounterCircle.tsx`, `components/Icons.tsx`, `components/PageShell.tsx`)
- Upgraded `CounterCircle` with a subtle `ChevronDownIcon` cue so the Home hero stays uncluttered without hiding `/about`:
  - **Desktop:** Hovering opens a cream dropdown menu (`pt-2` hover bridge) with **Your impact** (`{kept} kept`) and **About & privacy** (`/about`).
  - **Phone / Touch:** Single tap toggles the menu; tapping outside or pressing `Esc` closes it.
  - Added `z-30` on `PageShell`'s `<header>` so the menu floats cleanly above cards and sticky photos.

---

## 3. Desktop Home Spacing & Entrance Choreography (`components/PageShell.tsx`, `components/PhotoPicker.tsx`, `app/globals.css`)
- Adjusted Home bottom reserve in `PageShell` (`pb-[160px]`) to account for the transparent sky area at the top of the `220 px` hills SVG, and bumped the desktop sample card to `24 px` padding (`md:p-6`) and `140 px` tiles (`md:max-w-[140px]`) while leaving mobile unchanged.
- Added pure-CSS entrance animations inside `@media (prefers-reduced-motion: no-preference)`:
  - Tagline **Don't throw** (`0 ms`) → **it yet.** (`70 ms`) gentle `10 px` rise (`320 ms`)
  - Intro, CTA button, legend, and privacy note (`120 ms` rise)
  - Sample card (`140 ms` gentle `10 px` drop-in, `340 ms`)

---

## 4. Local Mobile Dev Origin (`next.config.ts`)
- Added `"10.200.234.189"` to `allowedDevOrigins` alongside `"192.168.100.119"` for LAN phone testing.
