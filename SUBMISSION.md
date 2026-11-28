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
| **0:20–1:40** | **Live phone demo (`https://cycle-fied.vercel.app`):** Scan 3 items with 3 different outcomes from our eval set (e.g., **leather jacket → Donate**, **plastic bottle → Recycle**, **chipped mug → Trash**), tap **Find donation centers near me** / **Find recycling drop-off near me**, and tap the **counter circle** to show the donut recap rising. |
| **1:40–2:15** | **The proof:** Show one clean slide with the Phase 10 numbers (**89%** steer-away, **87%** quality, **1.92 s** median, **93%** reliability, **5/5** unaided). |
| **2:15–2:45** | **How it's built & what's next:** Next.js + server-only Gemini Vision + Zod validation + device-only storage, and next steps (local rules, community totals, action follow-up). |
