# NOTES.md — Cyclefied Engineering & Operations Log

> Source of truth for operational limits, name checks, prompt versions, eval results, decisions, and error logs.

---

## 1. Project & Hosting
- **GitHub Repo:** `https://github.com/adr1anwashere/Cycle-fied` (verify public visibility & MIT `LICENSE`)
- **Assigned Vercel Address:** `https://cycle-fied.vercel.app` (claimed 2026-11-28)
- **Live Status:** Starter page deployed (Phase 1)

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
- **2026-11-28 (Phase 2):** Switched `GEMINI_MODEL` in `lib/config.ts` to `gemini-3.5-flash-lite` after `gemini-2.5-flash` returned `404 NOT_FOUND` for new keys and `gemini-3.8-flash` hit a 20 requests/day free-tier cap. Also converted `09_Close up wall.png` (which was actually HEIF/HEIC inside a `.png` filename) to JPEG.

---

## 7. Error Log
- **2026-11-28 (Phase 3 — iPhone XS LAN testing):** File picker opened on iPhone XS over `http://192.168.100.119:3000`, but choosing a photo did nothing. **Root cause:** Next.js 16 dev server blocks `/_next/` JS chunks from non-`localhost` origins unless listed in `allowedDevOrigins`. **Fix:** Added `allowedDevOrigins: ["192.168.100.119"]` to `next.config.ts` and ran `npm run dev -- -H 0.0.0.0`. Also used `<label htmlFor={inputId}>` outside a `sr-only` `<input type="file">` so both iOS Safari and Chrome work reliably.

---

## 8. Rollback Steps
*(Documented in Phase 9 after first Vercel deployment)*
