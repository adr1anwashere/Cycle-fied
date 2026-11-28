# Cyclefied — Don't throw it yet.

**Live App:** [https://cycle-fied.vercel.app](https://cycle-fied.vercel.app)

A free, account-less web app that helps people decide in seconds what to do with an item they're about to throw away: **repair, donate, sell, recycle, or trash**—with a one-sentence reason, a fallback option, local search links, and a device-only impact recap.

---

## Features
- **Instant photo recommendation:** Snap or upload a photo on your phone or desktop; client-side resizing (`~1024 px` JPEG with EXIF orientation handling) keeps uploads fast.
- **One clear answer + fallback:** Returns `Repair`, `Donate`, `Sell`, `Recycle`, or `Trash` with a one-sentence reason (including safe-disposal warnings for hazards like batteries and aerosols) and a different fallback option.
- **Find a place near me:** Opens a pre-filled Google Maps or web search for donation drop-offs, repair shops, recycling centers, or resale options (hidden for `Trash`).
- **Device-only impact circle & recap:** A 48 px counter badge tracks items kept out of the trash in `localStorage` with an inline-SVG donut chart, 2 × 2 breakdown, and recent list. No accounts, no database.
- **Hardened & accessible:** Magic-number file validation, Zod schema validation with retry, best-effort rate limiting, `SERVICE_PAUSED` kill switch, security headers/CSP, and 100 Lighthouse mobile Accessibility.

---

## Architecture

```text
Browser (Next.js client)
  - pick photo -> resize to ~1024px JPEG -> POST /api/analyze
  - render ResultCard, map/search link, counter (localStorage)
        |
        v
Next.js Route Handler  /api/analyze   (server only, holds the API key)
  - validate request (MIME type, magic bytes, 3 MB max)
  - best-effort rate limit + SERVICE_PAUSED kill switch
  - call Gemini vision with structured-JSON output
  - validate response with Zod (retry once on failure)
  - return typed result or typed error
        |
        v
Gemini API (free tier)
```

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

### Environment Variables
| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Google AI Studio API key (server-only, never exposed to client) |
| `SERVICE_PAUSED` | No | Set to `"true"` to immediately pause `/api/analyze` (`503 SERVICE_PAUSED`) |

---

## Tests & Evaluation

- **Run linter, typecheck, unit tests (43 tests), and production build:**
  ```zsh
  npm run lint && npm run typecheck && npm test && npm run build
  ```
- **Run the 30-image evaluation** (requires `npm run dev` running in another terminal):
  ```zsh
  npm run eval
  ```
  Outputs `eval/results.csv` with per-item results, reliability, steer-away rate, and median latency.

---

## Privacy & Limitations
- **Privacy:** Cyclefied does not store uploaded photos, collect personal data, or use analytics/trackers. Do not upload faces or personal information—photos are sent to the Google Gemini API (free tier) for analysis, where Google's free-tier terms allow Google to use submitted content to improve its products. Impact counts are stored only in your browser's `localStorage`.
- **Limitations:** AI recommendations can be wrong and do not reflect municipal-specific recycling rules—always verify local guidelines, especially for hazardous items. Availability depends on Gemini free-tier quotas.

---

## License
[MIT](./LICENSE)
