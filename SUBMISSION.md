# Cyclefied — Hackathon Submission Package

> Ready-to-paste text for your hackathon submission form. All numbers match `eval/results.csv` and `NOTES.md`.

---

## 1. Written Description (11b)

### What it does
**Cyclefied** (*"Don't throw it yet"*) is a free, account-less web app that helps people decide what to do with an item they are about to throw away. You snap or upload a photo on your phone, and within two seconds Cyclefied returns one clear recommendation—**Repair, Donate, Sell, Recycle, or Trash**—along with a one-sentence reason, a fallback option, and a **"Find a place near me"** button that opens a pre-filled map or resale search. A 48 px counter circle on the screen tracks how many items you have kept out of the trash on your device, opening a visual donut-chart recap.

### How it's built
Cyclefied is built with **Next.js (App Router), TypeScript, and Tailwind CSS**, hosted on **Vercel** (`https://cycle-fied.vercel.app`) with **Google Gemini (`gemini-3.5-flash-lite`)** via `@google/genai`. Large phone photos are resized client-side to 1024 px JPEG (with EXIF orientation handling) before hitting a server-only `/api/analyze` route. The backend validates file magic numbers (rejecting spoofed files), enforces structured JSON output with a **Zod** schema (with one automatic retry on malformed output), and maps all failures to typed, friendly errors. Your Gemini API key lives strictly in server environment variables—never in client code or the public repo—and device impact counts stay in `localStorage` with zero accounts or databases.

### Honest limitations
- AI recommendations can be wrong and do not reflect municipal-specific recycling rules, so every result includes *"AI can be wrong. Check local rules."*
- Availability depends on Gemini free-tier quotas (mitigated with a best-effort per-IP rate limiter and a `SERVICE_PAUSED` kill switch).
- Impact counts are stored per device in `localStorage` rather than a shared database.

### What I'd do next
1. Optional accounts and a shared community impact total.
2. An optional country/city selector backed by verified local recycling rules.
3. An embedded interactive map instead of external search links.
4. A lightweight follow-up check asking whether the user actually acted on the advice.
5. An offline / in-browser fallback model when API quotas are exhausted.

---

## 2. Theme Track Paragraph — Rethinking Waste (11c)

People throw away repairable, donatable, or recyclable items because discard decisions happen in seconds—standing over a bin without knowing their options. Cyclefied meets that moment with a two-second, single-action answer instead of a wall of rules. We measure success through **steer-away rate** (the share of recognized items directed to repair, donate, sell, or recycle), **recommendation quality** against a pre-written rubric, **reliability**, **latency**, and **unaided first-use clarity**, with a planned follow-up to measure whether users actually acted on the advice. In our 30-item evaluation across clothing, electronics, furniture, packaging, kitchenware, hazardous items, and tricky photos, Cyclefied achieved an **89% steer-away rate** (24 of 27 recognized items), **87% recommendation quality** (26 of 30 rated *reasonable*, 2 *partly*, 2 *wrong/502*), **93% reliability** (28 of 30 valid responses, with two transient `502` upstream errors and occasional over-guessing on blurry photos), a **1.92 s median latency**, and **5 of 5** testers completing a scan unaided.

---

## 3. Demo Video Outline (11d — 2:30 to 2:45 max)

| Time | What to show |
|---|---|
| **0:00–0:20** | **The problem:** Standing at the trash can with an old item in hand—in 3 seconds it usually ends up in the bin because figuring out repair/donate/recycle options takes too much effort. |
| **0:20–1:40** | **Live phone demo (`https://cycle-fied.vercel.app`):** Scan 3 items with 3 different outcomes from our eval set (e.g., **leather jacket → Donate**, **batteries or frayed cable → Recycle**, **chipped mug → Trash**), tap **Find donation centers** / **Find a drop-off**, and tap the **counter circle** to show the **Your impact** donut recap rising. |
| **1:40–2:15** | **The proof:** Show one clean slide with the Phase 10 numbers (**89%** steer-away, **87%** quality, **1.92 s** median, **93%** reliability, **5/5** unaided). |
| **2:15–2:45** | **How it's built & what's next:** Next.js + server-only Gemini Vision + Zod validation + device-only storage, and next steps (local rules, community totals, action follow-up). |

---

## 4. Word-for-Word Video Recording Script (~2:30)

> **Recording tip:** Open `https://cycle-fied.vercel.app` on your phone (fresh or reset history so the counter starts low, e.g., `0`), place the 3 items nearby on a clean surface (**leather jacket**, **AA batteries or frayed charging cable**, and **chipped ceramic mug**), and read at a natural, unhurried pace (~130 words/minute). Rehearse twice before recording.

### 0:00–0:20 — The Problem (Show: You holding an item over a bin, or open on Home screen)
> "We've all stood over a trash can with something old in our hand—an old jacket, a chipped mug, a tangled cable—knowing it probably shouldn't go in the bin, yet tossing it anyway. Not because we don't care, but because discard decisions happen in three seconds, and nobody wants to dig through ten city recycling pages just to figure out one item."

### 0:20–0:35 — Introducing Cyclefied (Show: Phone screen on Home — `"Don't throw it yet."`)
> "I built **Cyclefied** to meet people in that exact three-second moment. No accounts, no logins, completely free. You take a photo of an item, and in under two seconds Cyclefied gives you **one clear action**—Repair, Donate, Sell, Recycle, or Trash—plus a place nearby to actually take it."

### 0:35–1:00 — Scan 1: Donate (Show: Tap `"Take or upload a photo"` → snap leather jacket → `"Check what to do"` → Result `Donate` → tap `"Find donation centers"`)
> "Let's try three real items. First, a worn leather jacket. Notice how the background steps down into green as we move from picking a photo to the answer—and Cyclefied says **Donate**: it's still wearable, with **Sell** as a quieter fallback. One tap on **Find donation centers** opens a pre-filled map search right on the phone, and notice the counter badge at the top right ticked up by one."

### 1:00–1:20 — Scan 2: Safe Hazardous Disposal / Recycle (Show: Back / `"Try another item"` → snap AA batteries or frayed cable → Result `Recycle`)
> "Second item: dead AA batteries [or: a frayed charging cable]. Instead of letting people accidentally toss a fire or toxic hazard into regular trash or curbside recycling, Cyclefied recommends **Recycle** and explains why—to take it to a specialized battery [or e-waste] drop-off facility—along with a **Find a drop-off** button."

### 1:20–1:40 — Scan 3: Trash + Counter Recap (Show: Snap chipped mug → Result `Trash` → tap counter circle to open `"Your impact"`)
> "Third: a ceramic mug with a sharp chipped rim. Here, Cyclefied honestly recommends **Trash** because it isn't safe to donate or easy to recycle—with no unnecessary map button, and the kept-out counter stays unchanged. Tapping the counter opens **Your impact**, showing a breakdown of everything kept out of the trash, saved only on your device."

### 1:40–2:10 — Real Evaluation Proof (Show: Clean slide with Phase 10 metrics)
> "To test whether those answers actually hold up, I evaluated Cyclefied across 30 real household and hazardous items and observed five people using it without instructions. **89%** of recognized items were steered away from the trash, **87%** of all responses rated *reasonable* against a written rubric, median answer time was **1.92 seconds**, **93%** completed cleanly without transient errors, and **5 out of 5** testers finished a scan unaided."

### 2:10–2:35 — Architecture & What’s Next (Show: Clean architecture/next-steps slide, or back on live app)
> "Under the hood, it runs on Next.js and Vercel with photos resized on the phone before hitting a server-only route powered by Gemini Vision, strict Zod schema validation, magic-byte checks, and zero photo storage. Next, I want to add optional local city rules and a quick check-in asking whether people followed through—turning good intentions into measurable waste kept out of landfills. Cyclefied: don't throw it yet."
