# blueprint.md: Cyclefied

**Tagline:** Don't throw it yet.

> Engineering blueprint and delivery plan. Read together with `agent.md` and `visual-guidelines.md`.
> Every phase ends in a **quality gate**. No gate passed, no next phase.

---

## 1. Product brief

**Product:** A free, account-less web app. A user photographs an item they're about to discard and receives one clear recommendation: **repair, donate, sell, recycle, or trash**, with a short reason and a fallback. A circle badge shows how many items were kept out of the trash; tapping it opens a visual recap. All counts stay on the device.

**Track:** Theme Track, Rethinking Waste
**Problem targeted:** People discard reusable or recyclable items because, in the moment, they don't know their options. The decision happens in seconds, so the product must answer in seconds.
**Team:** One non-coding founder, working with an AI IDE
**Runway:** 20-25 days
**Budget:** $0

### Success metrics (defined now, measured in Phase 10)

| Metric | Definition | Target |
|---|---|---|
| Steer-away rate | % of recognized items given repair/donate/sell/recycle | Report honestly, no fixed target |
| Recommendation quality | % of eval-set items rated "reasonable" by a written rubric | >= 80% |
| Time to answer | Photo selected -> result visible, median | < 6 s |
| Reliability | % of eval runs that return a valid result (no crash, no malformed output) | >= 95% |
| First-use clarity | Test users who complete a scan unaided | 4 of 5 |

### Non-goals (explicitly out of scope)

Accounts, databases, payments, location tracking, native apps, community totals, admin dashboards, multi-language UI. Each adds failure modes and none serve the 3-minute demo or the Theme metric.

---

## 2. Architecture

```
Browser (Next.js client)
  - pick photo -> resize to ~1024px JPEG -> POST /api/analyze
  - render ResultCard, map/search link, counter (localStorage)
        |
        v
Next.js Route Handler  /api/analyze   (server only, holds the API key)
  - validate request (type, size)
  - best-effort rate limit + kill switch
  - call Gemini vision with structured-JSON output
  - validate response with a schema (Zod)
  - return typed result or typed error
        |
        v
Gemini API (free tier)
```

### Architecture decisions (ADRs, one line each)

| # | Decision | Why | Trade-off accepted |
|---|---|---|---|
| 1 | Next.js App Router, TypeScript | One repo for UI and secure backend; AI tools know it well | More moving parts than plain HTML |
| 2 | Vision LLM via API, no custom model | Handles arbitrary items with zero training | Depends on free-tier quotas and terms |
| 3 | Server-side API call only | Keeps the key secret in a public repo | Needs a deploy target that runs server code |
| 4 | No database; counter and recap history in localStorage | Zero cost, zero accounts, zero PII | Per-device counts; can be cleared |
| 5 | Structured JSON output + schema validation | Never trust model output | Slightly more code |
| 6 | Map/search deep links instead of a map API | Free, no keys, no coverage gaps | Less "wow" than an embedded map |
| 7 | No geolocation or local-rule claims | A wrong "recyclable here" is worse than silence | Advice is generic; disclaimer required |
| 8 | Model name in a single config constant | Free-tier models change; swapping must take one edit | None |

### API contract: `POST /api/analyze`

**Request:** `multipart/form-data` with one `image` field (JPEG/PNG/WebP, max ~3 MB after client resize).

**Success `200`:**
```json
{
  "item": "floor lamp",
  "condition": "frayed cord, shade intact",
  "recommendation": "repair",
  "reason": "A cord replacement is cheap and the lamp is otherwise sound.",
  "fallback": "donate",
  "searchHint": "lamp repair",
  "confidence": "high",
  "recognizable": true
}
```

**Errors:** always `{ "error": { "code": "...", "message": "friendly text" } }`

| HTTP | code | Meaning |
|---|---|---|
| 400 | `INVALID_IMAGE` | Missing, wrong type, or too large |
| 422 | `UNRECOGNIZABLE` | Model could not identify an item (not a failure; UI handles it) |
| 429 | `RATE_LIMITED` | Our limit or upstream quota reached |
| 502 | `UPSTREAM_ERROR` | Gemini failed or returned invalid output |
| 503 | `SERVICE_PAUSED` | Kill switch enabled |
| 504 | `UPSTREAM_TIMEOUT` | Gemini too slow |

---

## 3. Risk register

| Risk | Likelihood | Impact | Mitigation | Phase |
|---|---|---|---|---|
| API key leaks via public repo | Medium | Critical | `.gitignore`, `.env.example`, secret scan before every push, never `NEXT_PUBLIC_` | 1, 7, 11 |
| Free-tier quota exhausted during judging | Medium | High | Rate limit, friendly 429 UX, kill switch, recorded demo as backup, swappable model constant | 2, 7 |
| Free-tier terms or models change mid-build | Medium | Medium | Verify limits in Phase 0; re-verify in Phase 9 and 11 | 0, 9, 11 |
| Model returns malformed or off-schema JSON | High | Medium | Structured output + Zod validation + one retry + friendly error | 2 |
| Wrong or unsafe advice (batteries, chemicals) | Medium | High | Prompt hazard rule, disclaimer on every result, eval cases for hazards | 2, 7, 10 |
| Large phone photos break uploads | High | Medium | Client-side resize, server size check | 3 |
| Prompt injection via text in the photo | Low | Low | Schema-only output, never render model text as HTML, never act on it | 2, 7 |
| In-memory rate limit is unreliable on serverless | High | Low | Treated as best-effort only; kill switch is the real control | 7 |
| Photos containing faces/personal info | Medium | Medium | Visible warning, no storage, prompt forbids describing people | 7 |
| Scope creep | High | High | Non-goals list, one-phase-at-a-time rule, buffer days | All |
| Solo builder stuck on an error | High | Medium | Two-failed-fixes rule in `agent.md`, `NOTES.md` error log | All |

---

## 4. Timeline

| Days | Phases | Output |
|---|---|---|
| 1-2 | 0, 1 | Accounts, scaffold, secrets safe, CI skeleton |
| 3-6 | 2 | Backend returns validated advice for test images |
| 7-9 | 3, 4 | Upload flow and result UI |
| 10-12 | 5, 6 | Map links, counter circle and recap |
| 13-14 | 7 | Hardening: errors, limits, privacy, security review |
| 15-16 | 8 | Polish and accessibility |
| 17 | 9 | Production deploy |
| 18-19 | 10 | Evaluation run and user test, real metrics |
| 20-23 | 11 | README, written description, Theme paragraph, video, submit |
| 24-25 | Buffer | **No new work** |

**Scope-cut order if behind:** stretch goals -> Phase 8 polish -> secondary UI states. **Never cut:** Phases 7, 10, 11.

---

## 5. Phases and quality gates

Each phase lists: **Goal**, **Deliverables**, **Steps**, **Kickoff prompt** (paste into your AI IDE), and a **Quality gate** (every box must be ticked).

---

### Phase 0: Foundations (Day 1)

**Goal:** Tools, accounts, and a verified understanding of free-tier constraints.

**Deliverables:** Installed tooling, accounts, `NOTES.md`

**Steps**
1. Install Node.js (LTS) and Git. Create a GitHub account.
2. Create an empty **public** repo `cyclefied` with an MIT license.
3. **Name check:** search the name "Cyclefied" for domain (cyclefied.com is already taken, so the app will live at `cycle-fied.vercel.app`), GitHub, social handles, and your country's trademark database. Note in `NOTES.md` that a similarly named app, Cyclefi (a circular-economy rewards app), exists, and decide whether the difference is clear enough. Then create a Google AI Studio account and generate an API key. Store it in a password manager.
4. Create a Vercel account via GitHub login.
5. Read the **current** Gemini free-tier documentation. In `NOTES.md` record: available free models, requests/min, requests/day, image input support, and the data-use terms for free usage. Note the date checked.
6. Read the current Vercel Hobby plan limits (function duration, request body size, non-commercial terms). Record them in `NOTES.md`.
7. Put `agent.md` and `blueprint.md` in the project folder.

**Kickoff prompt:** *"Read agent.md and blueprint.md. We are starting Phase 0. Walk me through verifying my tools and creating NOTES.md, one step at a time."*

**Quality gate 0**
- [ ] `node -v` and `git --version` print versions
- [ ] Public repo exists with MIT license
- [ ] Name check done and recorded in `NOTES.md` (domain, handles, trademark search, Cyclefi note)
- [ ] API key stored privately, not in any project file
- [ ] `NOTES.md` has free-tier limits with the date checked
- [ ] `NOTES.md` has the Vercel limits that matter (body size, duration)
- [ ] You can state, in one sentence, what happens if the free quota runs out (answer: the app shows a friendly "try later" message; the recorded video is the backup)

---

### Phase 1: Scaffold, secrets, and CI skeleton (Days 1-2)

**Goal:** A running, deployable skeleton where leaking the key is structurally difficult.

**Deliverables:** Next.js app, env handling, lint/typecheck scripts, a GitHub Actions workflow

**Steps**
1. Scaffold Next.js (App Router, TypeScript, Tailwind, ESLint).
2. Create `.env.local` with `GEMINI_API_KEY`. Verify `.gitignore` excludes it.
3. Create `.env.example` with empty values, and a `lib/env.ts` that reads and validates env vars on the server and fails loudly if missing.
4. Add npm scripts: `lint`, `typecheck`, `test`, `build`.
5. Add a GitHub Actions workflow that runs lint, typecheck, and build on every push.
6. Add a simple secret-scan habit: before each push run `git diff --staged` and search for key-like strings. Optionally add a free secret-scanning tool the AI recommends.
7. Commit and push.
8. **Claim your address:** import the repo into Vercel right away as a project named `cycle-fied`. Vercel hands out `*.vercel.app` names first come, first served, and if `cycle-fied` is taken it adds a suffix. Record the address Vercel actually assigns in `NOTES.md` and use that everywhere below.

**Kickoff prompt:** *"Phase 1. Scaffold Next.js with the App Router and TypeScript. Set up env handling so the key is server-only, add .env.example, and add a GitHub Actions workflow that runs lint, typecheck and build. Explain each piece in plain English."*

**Quality gate 1**
- [ ] App loads at `localhost:3000`
- [ ] `npm run lint`, `typecheck`, and `build` all pass
- [ ] `git status` never shows `.env.local`
- [ ] Searching the GitHub repo for your key (first 6 characters) finds nothing
- [ ] GitHub Actions shows a green check
- [ ] No variable holding the key starts with `NEXT_PUBLIC_`
- [ ] Vercel project `cycle-fied` exists and its address loads the starter page; the exact address is recorded in `NOTES.md`

---

### Phase 2: AI service layer (Days 3-6)

**Goal:** A hardened server route that turns an image into validated, typed advice. No UI yet.

**Deliverables:** `/api/analyze`, `lib/gemini.ts`, `lib/schema.ts`, prompt file, test fixtures

**Steps**
1. Define the response schema once in `lib/schema.ts` using **Zod**. The TypeScript type is derived from it.
2. Write `lib/gemini.ts`: one function `analyzeImage(bytes, mime)` that calls Gemini with **structured JSON output** (response MIME type + schema, per current docs), a low temperature, and a timeout.
3. Keep the **model name** in `lib/config.ts` as a single constant.
4. Store the system prompt in `lib/prompt.ts` (see `agent.md` for guidance). Version it with a comment (`PROMPT_VERSION`).
5. Validate the model output with Zod. On failure, retry **once**, then return `UPSTREAM_ERROR`.
6. Implement the route: check content type and size, call `analyzeImage`, map every failure to the error codes in the API contract. Never leak raw upstream errors.
7. Add unit tests for the schema validator and the error mapper (use mocked model responses).
8. Create `eval/images/` with at least **10** starter photos (expanded to 30 in Phase 10) and a script `npm run eval` that sends each image through the route logic and writes `eval/results.csv`.

**Kickoff prompt:** *"Phase 2. Build the /api/analyze route and service layer exactly as specified in blueprint.md section 2. Use Zod validation, a single model constant, structured JSON output, one retry, and typed errors. Add unit tests with mocked model output. Do not build any UI."*

**Quality gate 2**
- [ ] 10 starter images all return schema-valid results
- [ ] Hazard items (battery, aerosol can) mention safe disposal in `reason`
- [ ] Empty request, wrong file type, and oversized file each return the correct `400`
- [ ] Mocked malformed model output produces `502`, not a crash
- [ ] Unit tests pass in CI
- [ ] Key appears only in server code; a search of the built client bundle finds nothing
- [ ] `NOTES.md` lists any bad results and the prompt version used

---

### Phase 3: Capture and upload flow (Days 7-8)

**Goal:** A person can take or choose a photo and reach the backend on a phone.

**Deliverables:** `PhotoPicker`, `lib/resizeImage.ts`, loading and error states

**Steps**
1. Large, thumb-friendly "Take or upload a photo" control using `<input type="file" accept="image/*">`.
2. Resize on the client to ~1024 px longest side, JPEG quality ~0.8. Use canvas. Handle EXIF rotation so photos don't arrive sideways.
3. Show a preview.
4. Send to `/api/analyze` with an `AbortController` timeout.
5. State machine: `idle -> preview -> loading -> success | error | unrecognized`. Keep it in one place.
6. For now, render the JSON as plain text.

**Kickoff prompt:** *"Phase 3. Build the photo picker with client-side resize (handling phone photo rotation), a preview, and a clear state machine for idle, loading, success, error and unrecognized. Show raw JSON for now."*

**Quality gate 3**
- [ ] Works on a laptop and on a real phone
- [ ] A 6 MB+ phone photo succeeds after resize
- [ ] Portrait phone photos are not rotated incorrectly
- [ ] Loading indicator appears within 100 ms of submit
- [ ] Cancelling or retrying never leaves the UI stuck

---

### Phase 4: Result experience (Days 8-9)

**Goal:** The answer is instantly legible.

**Deliverables:** `ResultCard`, empty/error/unrecognized views

**Steps**
1. Result card: item name, large recommendation label with icon and color, one-sentence reason, quieter fallback line ("Or you could: ...").
2. Never rely on color alone. Always pair with a text label and icon.
3. Render all model text as plain text, never as HTML.
4. "Try another item" fully resets state.
5. Unrecognized view: "I couldn't tell what this is. Try a closer, well-lit photo."
6. Add the "AI can be wrong. Check local rules" line to the card.

**Quality gate 4**
- [ ] All five outcomes render correctly (verified with fixtures, not just live calls)
- [ ] Unrecognized and error states are distinct and friendly
- [ ] Readable at 360 px width
- [ ] Reset returns to the initial state with nothing stale
- [ ] No use of `dangerouslySetInnerHTML` anywhere (search the codebase)

---

### Phase 5: "Find a place near me" (Day 10)

**Goal:** Close the loop for users who don't know where to go.

**Deliverables:** `lib/mapLinks.ts`, `FindPlaceButton`, unit tests

**Steps**
1. Build a pure function `getActionLink(recommendation, item, searchHint)` returning `{label, url} | null`.
2. Mapping:
   - donate -> Maps search "donation centers near me"
   - repair -> Maps search "`{searchHint}` near me"
   - recycle -> Maps search "recycling drop-off near me"
   - sell -> web search "where to sell used `{item}`"
   - trash -> `null` (button hidden)
3. URL-encode all inputs. Open in a new tab with `rel="noopener noreferrer"`.
4. Unit-test the function for all five outcomes and for hostile input (quotes, `&`, `#`, emoji).

**Quality gate 5**
- [ ] Unit tests cover all outcomes and hostile strings
- [ ] Each link opens the correct search on a phone
- [ ] Button absent for trash
- [ ] Links never contain unencoded model text

---

### Phase 6: Impact circle and recap (Days 11-12)

**Goal:** A circle badge with just a number in the middle. Tapping it opens a visual recap of everything the user has kept out of the trash.

**Deliverables:** `lib/history.ts`, `CounterCircle`, `RecapView`, `DonutChart`, tests

**Steps**
1. Store one versioned object under one key: `{ v: 2, scanned, kept, byOutcome: { repair, donate, sell, recycle }, recent: [{ item, outcome, at }] }`. `recent` holds the latest 50 entries (oldest dropped). **No photos are ever stored**, only the item name text, the outcome, and a timestamp, and all of it stays on the user's device.
2. Count only **successful, recognizable** results. Trash raises `scanned` only. Repair, donate, sell, and recycle raise `scanned`, `kept`, and that outcome's count, and add an entry to `recent`.
3. Item names come from the model: validate length, strip control characters, and render as plain text only.
4. **Counter circle:** 48 px circle, number only (see `visual-guidelines.md` 3.5). It is a real button with a descriptive `aria-label`, in the header of every screen except the recap. Show `99+` above 99. Brief pulse on increase, unless reduced motion is on.
5. **Recap view:** opens when the circle is tapped. Contains a donut chart by outcome with the total in the center, a 2 x 2 legend with counts, the sentence "X% of your scans (N of M) were steered away from the trash," a "Recently kept out" list, and the footnote "Saved on this device only." Include an empty state for zero items.
6. Draw the donut with **inline SVG** (no chart library). Give it an `aria-label` that spells out the numbers.
7. Add a "Reset my count" action with a confirmation step, placed on the recap screen.
8. Wrap all storage access in try/catch with an in-memory fallback. Read storage only after mount. Recover from corrupted values by resetting.
9. Unit-test the increment rules, the 50-entry cap, the percentage math, the donut segment math, and corrupted-storage recovery.

**Kickoff prompt:** *"Phase 6. Build the counter circle and recap view exactly as in visual-guidelines.md section 3.5 and 3.7, using the storage shape in blueprint.md Phase 6. Draw the donut with inline SVG. Write unit tests for the counting rules and chart math."*

**Quality gate 6**
- [ ] Trash raises `scanned` only; the four kept-out outcomes raise `kept` and their own count
- [ ] Unrecognized and error results change nothing
- [ ] Tapping the circle opens the recap; Back returns to where the user was
- [ ] Donut segments always add up to the total (test with 0, 1, and many items)
- [ ] Empty state shows when there is no history
- [ ] Recent list never exceeds 50 entries
- [ ] Persists across refresh; reset works after confirmation
- [ ] Corrupted storage value does not crash the app (edit it by hand in dev tools)
- [ ] Works with storage blocked (private mode)
- [ ] No photos or personal data in storage; item names render as plain text
- [ ] No hydration warnings in the console

---

### Phase 7: Hardening: reliability, security, privacy (Days 12-14)

**Goal:** Production-grade behavior under bad conditions.

**Deliverables:** Rate limiting, kill switch, security headers, privacy copy, security review

**Steps**
1. **Rate limiting (best-effort):** simple in-memory per-IP limiter in the route. Document honestly that serverless instances don't share memory, so this is a speed bump, not a wall.
2. **Kill switch:** env var `SERVICE_PAUSED=true` makes the route return `503` with a friendly message. Test it. This is your real protection if quota or abuse becomes a problem.
3. **Quota UX:** map upstream 429s to `RATE_LIMITED` with "Busy right now, try again in a minute."
4. **Security headers** in `next.config`: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` (or CSP frame-ancestors), and a reasonable Content-Security-Policy that the AI explains to you.
5. **Input hardening:** verify actual file bytes (magic numbers), not just the declared MIME type.
6. **Logging:** log error codes and latency only. **Never log images, keys, or user content.**
7. **Privacy copy:** main-screen note about not uploading faces or personal info and that photos are processed by an AI service and not stored by this app. Link to a short Privacy section in the README. Verify that statement against the Gemini free-tier data terms you recorded in Phase 0, and word it accurately.
8. **Dependency audit:** run `npm audit`; fix or document findings.
9. **Security self-review:** walk the checklist in `agent.md` section 8 and record results in `NOTES.md`.

**Quality gate 7**
- [ ] Rate limiter returns `429` after the threshold in a local burst test
- [ ] `SERVICE_PAUSED=true` returns `503` and the UI shows a friendly message
- [ ] Spoofed file (a text file renamed `.jpg`) is rejected
- [ ] Response headers verified in browser dev tools
- [ ] No image, key, or user text appears in any log output
- [ ] `npm audit` has no unresolved high or critical issues (or each is documented)
- [ ] Privacy note is visible and matches the verified data terms
- [ ] Security checklist completed and recorded

---

### Phase 8: Polish and accessibility (Days 15-16)

**Goal:** It looks credible and works for everyone. First thing to cut if behind.

**Steps**
1. One cohesive visual system: palette, type scale, spacing, consistent components.
2. Clear headline and one-line value proposition above the fold.
3. Accessibility pass: keyboard reachable controls, visible focus, color contrast, labels, alt text, `aria-live` for loading and results, respects reduced-motion.
4. Run Lighthouse (mobile) and fix issues. Target Accessibility >= 90.
5. Favicon, page title, meta description, and Open Graph image so shared links look good. Set Next.js `metadataBase` to the live address so share previews resolve correctly.
6. Test on at least 2 real phones and 2 browsers.

**Quality gate 8**
- [ ] Lighthouse mobile Accessibility >= 90, no critical issues
- [ ] Entire flow usable by keyboard
- [ ] Screen reader announces loading and result (spot-check)
- [ ] A stranger understands the app in 5 seconds (ask someone)
- [ ] No layout breakage on small screens

---

### Phase 9: Production deployment (Day 17)

**Goal:** A public, stable URL with a rollback path.

**Steps**
1. Use the Vercel project created in Phase 1 (`cycle-fied`). Add `GEMINI_API_KEY` (and optionally `SERVICE_PAUSED=false`) in Vercel's environment settings.
2. Deploy and run the full flow on the live URL from a phone on mobile data (not your Wi-Fi).
3. Re-check free-tier limits and Vercel terms against `NOTES.md`. Update any changes.
4. Confirm you know how to roll back (Vercel keeps previous deployments) and how to flip the kill switch.
5. Add a status line to `NOTES.md`: URL, deploy date, commit hash.
6. Tag the commit `v1.0.0-rc1`.

**Quality gate 9**
- [ ] Live URL works on mobile data
- [ ] Full flow works end to end on production
- [ ] Kill switch tested on production, then turned off
- [ ] Rollback steps written in `NOTES.md`
- [ ] Repo and Git history re-scanned for secrets
- [ ] One outside person completed a scan on their own phone

---

### Phase 10: Evaluation and user test (Days 18-19)

**Goal:** Real evidence for the Theme paragraph.

**Steps**
1. Expand `eval/images/` to **30 items** across: clothing, small electronics, furniture, packaging, kitchenware, books/toys, hazardous items, and 3 deliberately tricky or blurry photos.
2. Write the **rubric** first (in `NOTES.md`), for example: "reasonable" = a sensible person or a repair/recycling guide would agree; "partly" = defensible but misses a better option; "wrong" = unsafe or clearly mistaken.
3. Run `npm run eval`. Rate each result against the rubric yourself. Better: have a second person rate a sample of 10 to check agreement.
4. Compute: steer-away rate, quality rate, valid-result rate, median latency.
5. Run a **user test with 5 people**: give them a phone and an item, no instructions, observe. Record where they hesitate.
6. Write down the **top 3 failure modes** and one concrete fix for each. Implement any fix that takes under an hour; list the rest under "What I'd do next."
7. Re-run the eval after fixes and record before/after.

**Quality gate 10**
- [ ] `eval/results.csv` exists with 30 rated rows
- [ ] Rubric written before rating
- [ ] All five success metrics from section 1 calculated and recorded
- [ ] 5 user tests logged with observations
- [ ] Top 3 failure modes documented honestly, with fixes or next steps

---

### Phase 11: Submission package (Days 20-23)

**Goal:** Everything required, submitted early, verified from a logged-out browser.

**11a. Repository (Day 20)**
- [ ] `README.md`: one-line pitch, screenshot/GIF, live link, features, architecture diagram (the one in section 2), local setup, env vars, how to run tests and eval, privacy statement, known limitations, license
- [ ] Repo public, no secrets in files or history
- [ ] Clean, readable commit history; version tag
- [ ] `CONTRIBUTING`-style note not needed. Keep it short.

**11b. Written description (Day 21)**
- [ ] **What it does** (plain language, one paragraph)
- [ ] **How it's built** (stack, why each choice, the structured-output and validation approach, the secret-handling approach)
- [ ] **What I'd do next** (accounts and a shared community total, optional country setting for local rules with verified data sources, an embedded map, confirming whether users acted on the advice, offline/in-browser fallback model)
- [ ] Honest limitations (AI can be wrong, quota-dependent, counter is per device)

**11c. Theme Track paragraph (Day 21)**
One paragraph with:
- **The problem:** discard decisions made in seconds without knowing the options
- **How success is measured:** steer-away rate, quality rate against the rubric, and a proposed follow-up measure of whether users acted on the advice
- **Real numbers from Phase 10**, including the weaknesses
- [ ] Written, numbers match `eval/results.csv`

**11d. Demo video (Days 22-23), 2-3 minutes maximum**

| Time | Content |
|---|---|
| 0:00-0:20 | The problem, in one relatable story |
| 0:20-1:40 | Live phone demo: 3 items with 3 different outcomes, one map button tap, the counter rising |
| 1:40-2:15 | The proof: the eval metrics on one clean slide |
| 2:15-2:45 | How it's built and what's next |

- [ ] Rehearsed twice, recorded on a real phone screen plus voice
- [ ] Items chosen from ones that gave clearly correct results in Phase 10
- [ ] Under 3:00
- [ ] Uploaded to YouTube/Vimeo, link opens in an incognito window

**11e. Final verification (Day 23)**
- [ ] Every required item submitted: repo, video, written description, Theme paragraph
- [ ] All links tested logged out
- [ ] Live app still works; quota not exhausted
- [ ] Free-tier terms re-checked one last time

**Days 24-25: buffer. Fix only bugs that break the demo.**

---

## 6. Stretch backlog (only after Phase 11 is complete)

1. Optional country selector with a "check locally" note
2. Scan history on device
3. "Share my impact" image
4. In-browser fallback model when the API quota is exhausted
5. Dark mode

---

## 7. Progress tracker

| Phase | Gate passed | Date | Commit/tag |
|---|---|---|---|
| 0 Foundations | [x] | 2026-11-28 | |
| 1 Scaffold and CI | [x] | 2026-11-28 | phase-1-complete |
| 2 AI service layer | [x] | 2026-11-28 | phase-2-complete |
| 3 Capture flow | [x] | 2026-11-28 | phase-3-complete |
| 4 Result experience | [x] | 2026-11-28 | phase-4-complete |
| 5 Find a place | [x] | 2026-11-28 | phase-5-complete |
| 6 Counter | [x] | 2026-11-28 | phase-6-complete |
| 7 Hardening | [x] | 2026-11-28 | phase-7-complete |
| 8 Polish and a11y | [ ] | | |
| 9 Deployment | [x] | 2026-11-28 | v1.0.0-rc1 |
| 10 Evaluation | [x] | 2026-11-28 | phase-10-complete |
| 11 Submission | [ ] | | |
| UI v2 — Phase 1: Foundation & Home | [x] | 2026-12-02 | `v2-foundation` (`450f720`, awaiting visual QA & PR merge) |
| UI v2 — Phase 2: Ready, Result, Not recognized | [x] | 2026-12-02 | `v2-screens` (`bb46381`, awaiting visual QA & PR merge) |
| UI v2 — Phase 3: Your impact | [x] | 2026-12-02 | `v2-impact` (`978285f`, awaiting visual QA & PR merge) |
| UI v2 — Phase 4: Green descent (optional) | [x] | 2026-12-02 | `v2-descent` (awaiting visual QA & decision gate) |
