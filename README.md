# Cyclefied — Don't throw it yet.

**Live App:** [https://cycle-fied.vercel.app](https://cycle-fied.vercel.app)

A free, account-less web app that helps people decide in seconds what to do with an item they're about to throw away: **Repair, Donate, Sell, Recycle, or Trash**—with a one-sentence reason, a fallback option, local drop-off or resale links, and a device-only impact recap.

---

## Features

- **Instant photo recommendation:** Snap or upload a photo on phone or desktop, or test immediately with three built-in uncounted samples (**Sneakers**, **Glass jar**, **Frayed cable**). Client-side resizing (~1024 px JPEG with EXIF orientation correction) keeps uploads fast and within serverless limits.
- **Calm, focused flow:** Moves smoothly through **Home → Ready to check → Shimmer loading → Result** (and **Not recognized** when an image is unclear), keeping the photo in one steady frame with zero layout jumps.
- **One clear answer + local next step:** Returns `Repair`, `Donate`, `Sell`, `Recycle`, or `Trash` with a plain-English reason (including safe-disposal warnings for hazards like batteries and aerosols), a quieter fallback line (*"Or you could: ..."*), and a pre-filled search button (**Find repair shops**, **Find donation centers**, **Find a drop-off**, **Find places to sell** — hidden for `Trash`).
- **Device-only impact circle & recap:** A 48 px counter badge tracks items kept out of the trash in `localStorage` and opens **Your impact**, featuring an inline-SVG donut chart, outcome breakdown, steered-away percentage, recent items list, and a confirmation-gated reset.
- **Hardened & accessible:** Server-side magic-number file validation, strict Zod schema parsing with one automatic retry, typed friendly errors, best-effort per-IP rate limiting, a `SERVICE_PAUSED` kill switch, security headers/CSP, 44 px+ tap targets, `prefers-reduced-motion` support, and WCAG contrast compliance.

---

## Architecture

```text
Browser (Next.js App Router client)
  - pick photo or sample -> resize to ~1024 px JPEG -> Ready to check
  - POST /api/analyze -> render ResultCard, map/search link, Your impact (localStorage)
        |
        v
Next.js Route Handler  /api/analyze   (server only, holds the API key)
  - validate MIME type, magic bytes, and size (<= 3 MB)
  - best-effort rate limit + SERVICE_PAUSED kill switch
  - call Google Gemini Vision (gemini-3.5-flash-lite) with structured JSON output
  - validate response with Zod (retry once on malformed output)
  - return typed result or typed error ({ error: { code, message } })
```

### Tech Stack
- **Framework:** Next.js 16 (App Router), React 19, TypeScript (strict)
- **Styling & Fonts:** Tailwind CSS v4, `Nunito` + `Fraunces` via `next/font/google`
- **AI & Validation:** `@google/genai` (`gemini-3.5-flash-lite`), Zod v4
- **Testing:** Vitest (unit tests with mocked model output) + 30-image evaluation harness

---

## Local Setup

1. **Install dependencies:**
   ```zsh
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and add your Google AI Studio key:
   ```env
   GEMINI_API_KEY=your_google_ai_studio_key
   SERVICE_PAUSED=false
   ```
3. **Run the development server:**
   ```zsh
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

   To test from a phone on the same Wi-Fi network, run `npm run dev -- -H 0.0.0.0` and ensure your LAN IP is listed in `allowedDevOrigins` in `next.config.ts`.

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Google AI Studio API key (server-only, never exposed to client code) |
| `SERVICE_PAUSED` | No | Set to `"true"` to immediately pause `/api/analyze` (`503 SERVICE_PAUSED`) |

---

## Tests & Evaluation

- **Run linter, typecheck, unit tests (43 tests across 9 suites), and production build:**
  ```zsh
  npm run lint && npm run typecheck && npm test && npm run build
  ```
- **Run the 30-image evaluation** (requires `npm run dev` running in another terminal):
  ```zsh
  npm run eval
  ```
  Writes `eval/results.csv` across clothing, electronics, furniture, packaging, kitchenware, hazardous items, and intentionally tricky photos.

### Measured Evaluation Metrics (Phase 10, 30 Items + 5 Testers)
- **Steer-away rate:** **89%** (`24/27` recognized items steered away from trash)
- **Recommendation quality:** **87%** rated *reasonable* against a pre-written rubric (`26/30` *reasonable*, `2/30` *partly*, `2/30` *wrong/502*)
- **Reliability:** **93%** valid responses (`28/30`: `27` `200` + `1` `422 UNRECOGNIZABLE`, `2` transient `502` upstream errors)
- **Median latency:** **1.92 s** (`1923 ms`)
- **First-use clarity:** **5/5** testers completed a scan unaided

---

## Privacy & Known Limitations

- **Privacy:** Cyclefied does not store uploaded photos, require accounts, collect personal data, or run analytics/trackers. Do not upload faces or personal information—photos are sent in memory to the Google Gemini API (free tier) for analysis, where Google's free-tier terms allow Google to use submitted prompts and images to improve its products. Impact counts and recent item names stay strictly in your browser's `localStorage` (sample clicks are never counted).
- **Limitations:** AI recommendations can be wrong and do not reflect municipal-specific recycling rules—always check local guidelines, especially for batteries, aerosols, and electronics. Availability depends on Gemini free-tier quotas.

---

## License

[MIT](./LICENSE)
