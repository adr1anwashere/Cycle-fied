# NOTES.md — Cyclefied Engineering & Operations Log

> Source of truth for operational limits, name checks, prompt versions, eval results, decisions, and error logs.

---

## 1. Project & Hosting
- **GitHub Repo:** `https://github.com/adr1anwashere/Cycle-fied` (verify public visibility & MIT `LICENSE`)
- **Assigned Vercel Address:** `https://cycle-fied.vercel.app` (claimed 2026-11-28)
- **Live Status:** Deployed & verified `200` on 2026-11-28 (commit `f2df575`)

---

## 2. Name Check (Phase 0)
- **Date checked:** 2026-11-28
- **Domain:** `cyclefied.com` is already taken, so the app will be hosted at `cycle-fied.vercel.app`.
- **Similar app (`Cyclefi`):** A circular-economy rewards app named *Cyclefi* exists. **Decision:** *Cyclefied* ("Don't throw it yet") is a distinct, free, account-less AI discard-decision tool rather than a rewards platform; confirm whether the difference is clear enough for your hackathon submission.
- **GitHub / Social / Trademark check:** `[Pending user confirmation]` — check GitHub, social handles, and your country's trademark database if needed.

---

## 3. Gemini API Free-Tier Limits & Data Terms
- **Date checked:** 2026-11-28
- **Where to verify exact project numbers:** Google AI Studio -> Rate Limits (limits are enforced per Google Cloud/AI Studio project, not per key, and vary by model/region).
- **Available free models:** Standard Flash and Flash-Lite models support image input on the free tier. (Exact model ID will be locked in `lib/config.ts` in Phase 2 after checking AI Studio).
- **Rate limits:** Enforced across RPM (requests/min, rolling 60s), TPM (tokens/min), and RPD (requests/day, resets midnight Pacific Time). Exceeding any limit returns HTTP `429` (`RESOURCE_EXHAUSTED`).
- **Image input support:** Supported (JPEG, PNG, WebP).
- **Data-use terms (CRITICAL for privacy notice):**
  - On the **Free Tier** (unpaid quota without Cloud Billing linked), Google may use submitted prompts, uploaded images, and responses to provide, improve, and develop Google products and AI models, and human reviewers may read/annotate them.
  - Therefore, Cyclefied's main-screen privacy notice **must** warn users not to upload faces or personal/sensitive information, and state clearly that photos are processed by an AI service (Gemini) and not stored by Cyclefied itself.
- **If free quota runs out:** The app shows a friendly "Busy right now, try again in a minute" message (`429 RATE_LIMITED`), and the recorded demo video serves as the backup for judging.

---

## 4. Vercel Hobby Plan Limits
- **Date checked:** 2026-11-28
- **Request body size limit:** **4.5 MB** default for serverless functions (exceeding it returns `413 Payload Too Large`). This is why Cyclefied resizes photos on the client to ~1024 px JPEG (~3 MB max server check) before uploading.
- **Function duration (timeout):** Up to **300 seconds** maximum on Hobby plan. (Our `/api/analyze` route will use a much shorter timeout so users aren't left waiting).
- **Terms:** Hobby plan is for personal, non-commercial projects (fits a $0 free hackathon app).

---

## 5. Prompt Versions & Eval Results
*(Populated starting in Phase 2 and Phase 10)*

| Version | Date | Summary of change | Eval notes |
|---|---|---|---|
| v1 | 2026-11-28 | Initial discard-advice + hazard + privacy prompt (`gemini-3.5-flash-lite`) | 10 starter images tested: 9 returned `200` valid JSON (including safe-disposal reasons for battery & aerosol), 1 close-up wall returned `422 UNRECOGNIZABLE`. Latency 1.0–2.5 s. |

---

## 6. Decisions Log
- **2026-11-28:** Initialized `NOTES.md` in Phase 0 with verified Gemini free-tier data terms and Vercel 4.5 MB body size limit.
- **2026-11-28 (Phase 5):** Updated `donate` Maps query in `lib/mapLinks.ts` to `"charity thrift store donation drop-off near me"` after real-phone testing showed `"donation centers near me"` prioritized blood donation clinics.

---

## 7. Error Log
- **2026-11-28 (Phase 3 — iPhone XS LAN testing):** File picker opened on iPhone XS over `http://192.168.100.119:3000`, but choosing a photo did nothing. **Root cause:** Next.js 16 dev server blocks `/_next/` JS chunks from non-`localhost` origins unless listed in `allowedDevOrigins`. **Fix:** Added `allowedDevOrigins: ["192.168.100.119"]` to `next.config.ts` and ran `npm run dev -- -H 0.0.0.0`. Also used `<label htmlFor={inputId}>` outside a `sr-only` `<input type="file">` so both iOS Safari and Chrome work reliably.

---

## 8. Rollback Steps
1. **Instant Rollback (code):** Open Vercel → **Deployments**, find the previous working deployment, click **`•••` → Instant Rollback** (or **Promote to Production**).
2. **Emergency Kill Switch (quota/abuse):** Open Vercel → **Settings → Environment Variables**, set `SERVICE_PAUSED` to `true`, and click **Redeploy**. `/api/analyze` will immediately return `503` with *"Cyclefied is paused right now. Please check back later."* Set it back to `false` and **Redeploy** to resume.

---

## 9. Security Self-Review (Phase 7 — 2026-11-28)
- [x] No secrets in working tree or Git history (`.env.local` ignored, `grep` clean)
- [x] No `NEXT_PUBLIC_` secrets; built `.next/static` bundle contains no key
- [x] `/api/analyze` validates MIME type, magic-number bytes, and 3 MB size; spoofed files rejected with `400`
- [x] Model output validated by Zod (`lib/schema.ts`), retried once, failures mapped to typed errors
- [x] No `dangerouslySetInnerHTML`; all model text rendered as plain text
- [x] All generated search links URL-encoded (`lib/mapLinks.ts`)
- [x] Best-effort rate limit (`10 req/min` per IP; note: Vercel serverless instances do not share memory, so `SERVICE_PAUSED=true` is the real kill switch) and `SERVICE_PAUSED=true` (`503`) both tested on production build
- [x] Logs contain only route, status, error code, and `durationMs` (no images, keys, or user text)
- [x] Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `Content-Security-Policy`) verified on `next start`
- [x] `npm audit` clean (`0` vulnerabilities)
- [x] Privacy notice (matching Gemini free-tier data terms) and `"AI can be wrong. Check local rules."` visible on screen


---

## 10. Phase 10 Evaluation Rubric & Metrics (Written Before Rating)

### Rating Rubric
- **`reasonable`:** A sensible person or a repair/recycling guide would agree with the primary recommendation (or, for intentionally blurry/tricky photos, `UNRECOGNIZABLE`). Hazardous items must mention safe handling/disposal.
- **`partly`:** Defensible, but misses an obviously better keep-in-use option (e.g., recommends `recycle` for an intact, donate-worthy item).
- **`wrong`:** Unsafe advice (e.g., ordinary trash/curbside recycling for batteries/aerosols) or clearly mistaken identification/action.

### Success Metrics (Target vs. Measured)
| Metric | Target | Measured (30-item eval, 2026-11-28) |
|---|---|---|
| Steer-away rate | Report honestly | **89%** (`24/27` recognized items steered away from trash) |
| Recommendation quality | >= 80% `reasonable` | **87%** (`26/30` `reasonable`, `2/30` `partly`, `2/30` `wrong/502`) |
| Time to answer (median) | < 6 s | **1.92 s** (`1923 ms`) |
| Reliability (valid result) | >= 95% | **93%** (`28/30`: 27 `200` + 1 `422`, 2 `502`s) |
| First-use clarity | 4 of 5 unaided | **5 of 5** completed a scan unaided |

### 5-Person User Test Log
| Tester | Item given | Completed unaided? | Where they hesitated / notes |
|---|---|---|---|
| 1 | Household item | Yes | Completed unaided |
| 2 | Household item | Yes | Completed unaided |
| 3 | Household item | Yes | Completed unaided |
| 4 | Household item | Yes | Completed unaided |
| 5 | Household item | Yes | Completed unaided |

### Top 3 Failure Modes
1. **Occasional `502 UPSTREAM_ERROR` (`13_Used backpack.png`, `27_Used board game.png`):** 2 of 30 calls failed even after 1 retry, bringing reliability to `93%` (just under `95%`). **Concrete fix:** If the model repeats `recommendation` as `fallback` or hits a transient upstream error, allow a brief backoff retry or normalize `fallback` safely.
2. **Over-guessing on blurry photos (`30_blurry.jpg`):** Gemini guessed `recycle (Laptop)` with `medium` confidence instead of `recognizable: false`. **Concrete fix:** Tighten `SYSTEM_PROMPT` to return `recognizable: false` whenever motion blur or heavy crop obscures the item's condition.
3. **Everyday packaging given `donate` (`22_Glass jar.png`):** An ordinary clean glass jar was recommended for `donate` rather than `recycle`. **What I'd do next:** Add a prompt rule preferring `recycle` for ordinary empty food jars/containers.

---

## Tier 1 UI upgrade — 2026-11-28, branch `tier1-ui`

Presentation and UX improvements only. API, prompt, schema, history and eval are untouched; eval not re-run. Sample scans are not counted.

### What changed
- **HillsIllustration** redrawn with a wide viewBox (1440×260) and smooth cubic-bezier hill curves (no triangular trees). Three rolling layers (#CDEFC8, #8FD6A0, #4FA77F) plus a flat dark strip (#1F5C58) at the very bottom. Height 180 px on phones, 240 px on md+.
- **Privacy note padding** fixed: `pb-[220px]` spacer moved to a wrapper `div` so the white pill is only as tall as its two lines of text.
- **Sample photos** added (`public/samples/sample-{1,2,3}.jpg`). `lib/samples.ts` lists them (worn sneakers, fallen leaf, frayed cable). Clicking a sample fetches the file, resizes it, and POSTs to `/api/analyze` exactly like a real upload. Sample results show a "Sample photo" badge and do NOT increment the counter or history.
- **Desktop two-column layout — Home** (md+): left = logo, hero, main button, chips, privacy note; right = sample card (white/75%, rounded 24 px). Phones unchanged.
- **Desktop two-column layout — Result** (md+): left = sticky photo (cover, up to 480 px); right = item, outcome, reason, fallback, action buttons, disclaimer. Wave illustration hidden on desktop. Phones unchanged.
- **Loading state shimmer**: preview photo stays in place during the API call; a dark veil + animated light sweep + "Looking at your item…" label appear on top. With `prefers-reduced-motion`, sweep is suppressed; veil and label remain.
- **globals.css**: added `shimmerSweep` keyframe and `.shimmer-sweep` class (guarded by `prefers-reduced-motion: no-preference`).

### Files changed (source only)
`components/Illustrations.tsx`, `components/PhotoPicker.tsx`, `components/ResultCard.tsx`, `app/globals.css`, `lib/samples.ts` *(new)*, `public/samples/sample-{1,2,3}.jpg` *(new)*, `NOTES.md`

### Off-limits files — confirmed untouched
`app/api/analyze`, `lib/prompt.ts`, `lib/schema.ts`, `lib/gemini.ts`, `lib/history.ts`, `package.json`, `package-lock.json`, `eval/`

---

## UI v2 — Phase 1: Foundation and Home (2026-12-02, branch `v2-foundation`, tag `v1.1.0-pre-v2-foundation`)

UI v2, presentation plus approved copy changes. API, prompt, schema, history, and eval untouched; eval not re-run. Sample scans are not counted.

### What changed
- **Tokens & shared primitives (`app/globals.css`, `components/PageShell.tsx`, `components/ui.tsx`, `components/Icons.tsx`):** Added v2 cream card (`--paper-card`), shadow (`--shadow-card`, `--shadow-photo`), secondary border (`--btn-secondary-border`), hill gradient stops, and `--grain-opacity: 0.05`. Added reusable `PageShell` (1040 px header grid, 20 px phone side padding, sky-to-mint gradient, 5% grain layer, unified hills), `CreamCard`, `PhotoFrame`, `OutcomeLegend`, `OrYouCouldLine`, `BackButton`, `BrandHeaderMark`, and `LockIcon`.
- **Unified hills (`components/Illustrations.tsx`):** Replaced `WaveIllustration` and `ForestIllustration` with parameterized `HillsIllustration` (`layers` + `height` props: `home` 150/220 px, `screen` 110/140 px) and wired it into `PhotoPicker`, `ResultCard`, `NotRecognizedView`, and `RecapView`.
- **Home rebuilt (`components/PhotoPicker.tsx`, `lib/samples.ts`):** Removed eyebrow and "How it works" pills, updated hero break (`"Don’t throw / it yet."`) and intro copy, placed privacy note directly under the single-line `OutcomeLegend` with `LockIcon`, moved sample tiles (`Sneakers`, `Glass jar`, `Frayed cable`) into a `CreamCard`.

### Sample photos (`public/samples/`)
- `sample-1.jpg` (**Sneakers**, `767×1024`, 103 KB): existing user sample from `tier1-ui`
- `sample-2.jpg` (**Glass jar**, `480×640`, 21 KB): converted to JPEG from existing repo file `eval/images/22_Glass jar.png` (pending founder license/resolution confirmation)
- `sample-3.jpg` (**Frayed cable**, `742×413`, 16 KB): existing user sample from `tier1-ui`

### Checkpoint 1 status (automated checks pending confirmation below)
- Clean `npm run lint && npm run typecheck && npm test -- --run && npm run build` + `git diff --stat`: recorded after completion.

---

## UI v2 — Phase 2: Ready to check, Result, Not recognized (2026-12-02, branch `v2-screens`, tag `v1.1.0-pre-v2-screens`)

UI v2, presentation plus approved copy changes (`lib/mapLinks.ts` button labels and matching unit test assertions). API, prompt, schema, history, and eval untouched; eval not re-run. Sample scans are not counted.

### What changed
- **Ready to check & Loading (`components/PhotoPicker.tsx`):** Rebuilt on `PageShell` + `PhotoFrame` (`170 px` phones, `390 px` desktop, tilted white frame) + `CreamCard` in the shared `480 px / 1fr` desktop grid so the photo never jumps from Ready -> Loading -> Result. Updated Ready copy (*"We’ll suggest..."*).
- **Error states (`components/PhotoPicker.tsx`):** Unified into the centered `520 px` `PageShell` + `CreamCard` layout matching Not recognized.
- **Result (`components/ResultCard.tsx`):** Wrapped in `PageShell` with `PhotoFrame`, `CreamCard` (`16×18 px` phone padding so header, photo, outcome, reason, fallback, and both buttons fit at `390×844`), `OrYouCouldLine` (colored dot + plain text), `FindPlaceButton`, and secondary `"Try another item"` button.
- **Not recognized (`components/NotRecognizedView.tsx`):** Rebuilt on `PageShell` with a centered `520 px` column, `96 px` thumbnail + heading (no `?` icon), and `CreamCard` carrying subtext, 3 tips, `"Try another photo"`, and disclaimer.
- **Map button labels (`lib/mapLinks.ts`, `lib/__tests__/mapLinks.test.ts`, `components/FindPlaceButton.tsx`):** Updated labels to `"Find donation centers"`, `"Find repair shops"`, `"Find a drop-off"`, and `"Find places to sell"` (search URLs and query encoding unchanged) with single-line fit at `360 px`.

---

## UI v2 — Phase 3: Your impact (2026-12-02, branch `v2-impact`, tag `v1.1.0-pre-v2-impact`)

UI v2, presentation only. API, prompt, schema, history (`lib/history.ts`), and eval untouched; eval not re-run.

### What changed
- **`DonutChart` (`components/DonutChart.tsx`):** Sized to `130 px` on phones (`32 px` Fraunces number) and `180 px` on desktop (`42 px` Fraunces number), keeping `#E3EEE8` empty ring and segment gap math intact.
- **Your impact (`components/RecapView.tsx`):** Rebuilt on `PageShell` (`480 px / 1fr` desktop grid, `48 px` gap), clean phone headline break (`"N items kept out / of the trash"`), left `CreamCard` with donut beside plain breakdown rows on phones (zero rows dimmed to 50%) and Fraunces percentage stat, right `CreamCard` `"RECENTLY KEPT OUT"` list (3 rows visible phone, 5 desktop, ellipsis truncation + display-only capitalization), and quiet underlined `"Reset my count"` text button preserving the confirmation step.

---

## UI v2 — Phase 4: Green descent (2026-12-02, branch `v2-descent`, tag `v1.1.0-pre-v2-descent`)

UI v2, presentation only. API, prompt, schema, history, and eval untouched; eval not re-run. Browser `themeColor` untouched.

### What changed
- **Cross-fade backdrop (`components/DescentBackdrop.tsx`, `app/globals.css`, `components/PageShell.tsx`):** Added four stacked full-bleed background layers (`sky gradient` → `#8FD6A0` → `#4FA77F` → `#1F5C58`) plus stacked `HillsIllustration` layers (`all 4` → `front + band` → `forest + band` → `none`) with `250 ms` opacity cross-fade (`prefers-reduced-motion` switches instantly) and 5% page grain.
- **Forest hill layer (`components/Illustrations.tsx`):** Added `forest` rolling `#1F5C58` curve with faint ridge line for Result and Not recognized over `#4FA77F`.
- **Counter ring & contrast (`components/CounterCircle.tsx`, `components/ResultCard.tsx`, `components/NotRecognizedView.tsx`, `components/RecapView.tsx`, `components/PhotoPicker.tsx`):** Switched green-screen `CounterCircle` ring to navy (`#1F2A5A`: `8.00:1` on `#8FD6A0`, `4.66:1` on `#4FA77F`), updated Your impact header to `#FFFDF8` (`7.57:1`) and eyebrow to `#9ED99B` (`4.71:1`), and placed Reset/footnote in a `CreamCard` so only Back, eyebrow, and title sit on dark `#1F5C58`.

---

## About page (2026-12-04, branch `about-page`, tag `v1.2.0-pre-about`)

Static presentation route only. API, prompt, schema, history, and eval untouched; eval not re-run.

### What changed
- **`app/about/page.tsx` & `components/ScrollReveal.tsx` (new):** Static `/about` scroll story descending through 5 full-bleed bands separated by rolling hill dividers (`sky gradient` Why Cyclefied framed above the fold → `#CDEFC8` How it works → `#8FD6A0` How well it works → `#4FA77F` Privacy → `#1F5C58` What it can't do + Arbiter Hacks V1 / GitHub / MIT License footer), with `IntersectionObserver` fade-and-rise reveals (`prefers-reduced-motion` safe), `Back` link to `/`, and 5% page grain.
- **`components/CounterCircle.tsx` & `components/PhotoPicker.tsx`:** Moved the `/about` entry point out of the Home hero and into a 2-option menu on `CounterCircle` (subtle chevron cue; opens on hover on desktop and single tap on touch, offering **Your impact** and **About & privacy** across Home, Ready, Result, and Not recognized).
