# ui-upgrade-v2.md: Cyclefied unified UI (all five screens, desktop and phone)

> Handoff spec for the coding agent. Read `agent.md`, `visual-guidelines.md`, `blueprint.md`, and `NOTES.md` first, then this file.
> **Presentation only.** This replaces `ui-upgrade.md` and `result-paper.md` for any work not yet merged. Where this file and an older one disagree, this file wins.
> Visual reference: the UI mockup canvas, "Unified UI v2" section (https://claude.ai/artifact/UB4PeSm5fkkro5VniUu9Ss): Home, Result, Not recognized, and Your impact, each on desktop and phone. The "Ready to check" screen and the "green descent" (Phase 4) are specified here in words, because they are not on the canvas yet. If you cannot open the canvas, follow the specs below.

---

## 0. Ground rules (apply to every phase)

1. **Presentation only.** No behavior, data, or logic changes.
2. **OFF-LIMITS** (stop and ask me if you think one needs to change): `app/api/analyze/`, `lib/prompt.ts`, `lib/schema.ts`, `lib/gemini.ts`, `lib/history.ts`, `package.json`, `package-lock.json`, everything in `eval/`.
3. **Approved copy-only exceptions:** the button label strings in `lib/mapLinks.ts` (search URLs and query strings must NOT change; update its unit tests for the new labels only), and the sample labels and files in `lib/samples.ts`. Every other copy change is listed in section 4. Ask before changing anything else.
4. **No new dependencies.** Download nothing from the internet. `next/font/google` is allowed.
5. **One phase = one branch**, created from an up-to-date `main` and tagged first for rollback. Never work on `main`.
6. **Small steps,** each explained in plain English. I do not write code.
7. **Before every commit:** `rm -rf .next`, then `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. All four must pass.
8. **Never commit, push, or merge until I confirm.** Before any push, remind me to run `git status` and confirm `.env.local` is not listed.
9. **Run `git diff --stat`** and confirm no off-limits file changed.
10. **Stop at the end of each phase** and report in plain English: what changed, which files, what to test.
11. **Accessibility stays intact:** contrast per section 3.9, 44 px tap targets, visible focus, `aria-hidden` on decoration, `prefers-reduced-motion` respected.

---

## 1. Prerequisites (check and report before Phase 1)

- [ ] Report which build is live and which branches are merged (`git branch -a`, `git log --oneline -10`, and the current state of `main`). Earlier phases (sample photos, two-column Home and Result, loading state) may or may not be merged. Tell me what already exists so you do not redo it.
- [ ] CI on `main` is green and the working tree is clean.
- [ ] Sample photos exist in `public/samples/` and are my own or CC0, resized to about 1024 px and under about 200 KB each, with no faces or personal information. The new sample set is **Sneakers, Glass jar, Frayed cable** (replacing the leaf, which has no sensible outcome among our five). If the glass jar photo is missing, stop and ask me. Do not download one.
- [ ] A real upload works on the Vercel preview. If it shows "Something went wrong analyzing that photo," the likely cause is `GEMINI_API_KEY` not being enabled for **Preview** in Vercel. Tell me. Do NOT change API code to work around it.

---

## 2. Screens in scope

| # | Screen | Notes |
|---|---|---|
| 1 | **Home** (tagline) | Photo picker and samples |
| 2 | **Ready to check** | After a photo is chosen, before analysis |
| 3 | **Result** | Success screen |
| 4 | **Not recognized** | Also the template for error states |
| 5 | **Your impact** | Recap opened from the counter circle |

Each screen is specified for **desktop (md and up)** and **phone (below md)**. States to cover with the same components: loading, rate-limited, service paused, offline, empty recap.

---

## 3. Design system v2

### 3.1 Tokens

| Token | Value |
|---|---|
| Ink | `#1F2A5A` |
| Ink muted | `#2F3B6B` |
| Brand teal | `#0F7A66` |
| Sky gradient | `linear-gradient(180deg, #8FD3F4 0%, #BFE9DB 55%, #DDF3D5 100%)` |
| Hill greens (lightest to darkest) | `#CDEFC8`, `#8FD6A0`, `#4FA77F`, `#1F5C58` |
| Hill gradients (ridge to base) | back `#E2F8DD` to `#CDEFC8`; middle `#A9E4B6` to `#8FD6A0`; front `#62BC94` to `#4FA77F` |
| Card (cream paper) | fill `rgba(255,253,248,0.94)`, radius 24 px, shadow `0 2px 12px rgba(31,42,90,0.10)`, no border |
| Photo frame | white, padding 14 px (10 px on phones), radius 6 px, shadow `0 6px 18px rgba(31,42,90,0.16)`, tilt -1.2deg (-1deg on phones) |
| Divider | `#E6EFEA` |
| Outcome colors | Repair `#0F7A66`, Donate `#1F2A5A`, Sell `#7CC4E8`, Recycle `#9ED99B`, Trash `#9AA8A0` |
| Grain | `public/textures/grain.svg`, opacity 0.05, behind page backgrounds only |

Keep these in shared CSS variables or the theme. Do not hard-code colors in components.

### 3.2 Typography
- **Nunito** for everything, **Fraunces** (weights 700 and 800, via `next/font/google`, `--font-display`, `letter-spacing: -0.01em`) **only** on: the Home hero headline, the Cyclefied wordmark, the Result outcome word, the Your impact headline, the donut's center number, and the big percentage stat.
- Hero headline breaks as "Don’t throw / it yet." at every width (an explicit break). Use `text-wrap: balance` on other multi-line headings and on the intro paragraph so no single word is left alone on a line.
- Sizes: hero 60 px desktop / 44 px phone; outcome word 64 / 48; screen titles 28-40; body 16-18; small text never below 12 px.

### 3.3 Layout rules
- **One header grid.** On desktop, every screen's header (logo or Back on the left, counter circle on the right) sits in a **1040 px centered container**, even when the content below is narrower. The counter circle must not move between screens. On phones, 20 px side padding.
- **Back** always shows the chevron icon plus the word "Back".
- **Counter circle:** 48 px, white fill, number only, 3 px ring. Shown on every screen except Your impact. Keep its `aria-label`.
- **Cards carry content.** All body text, buttons, eyebrow labels, and data sit on cream cards, never directly on the gradient or grain. The only text allowed directly on the page background is the Back button, the screen title, and the logo.
- **Pills only for things you can tap.** Informational text (outcome legend, "Or you could," privacy note, steps) is plain text with a dot or icon. Buttons and sample tiles keep their shapes.

### 3.4 Background and illustration
- Every screen has a full-bleed, `min-height: 100dvh` background plus the grain layer.
- **One hills component** (`HillsIllustration`) used everywhere. Props: `layers` (which of the four to draw), `height`. `viewBox="0 0 1280 180"`, `preserveAspectRatio="xMidYMax slice"`, `aria-hidden`, full viewport width, anchored to the bottom edge, no text on or over it. Never use triangles or jagged shapes. Geometry (each layer is a closed path plus a 1 px white ridge line):
  - back: `M0 70 C160 30 320 60 520 74 C720 88 900 40 1280 52 L1280 180 L0 180Z` (ridge opacity 0.6)
  - middle: `M0 108 C180 84 360 100 560 108 C780 118 1000 90 1280 98 L1280 180 L0 180Z` (0.5)
  - front: `M0 140 C200 124 420 136 640 140 C860 144 1060 128 1280 132 L1280 180 L0 180Z` (0.4)
  - band: `rect y=158 height=22 fill #1F5C58`
- **Base heights (before Phase 4):** Home 220 px desktop / 150 px phone; all other screens 140 / 110. All four layers on every screen.
- Reserve bottom padding equal to the hills height so content never overlaps them.

### 3.5 Components
- **Primary button:** pill, 56 px (54 on phones), brand teal, white 16-17 px bold label, optional 22 px leading icon.
- **Secondary button:** pill, 50-54 px, white fill, 1 px `#D5DED7` border, navy label.
- **Text link / quiet button:** underlined navy 14-15 px bold, 44 px minimum height.
- **Outcome legend:** one line of plain items: a 10 px dot in the outcome color plus a 13 px bold navy label. No backgrounds.
- **"Or you could" line:** a 10 px dot in the fallback outcome's color plus "Or you could: Recycle." Plain text, not a pill.
- **Privacy note:** 12 px muted text with a small lock icon, directly under the primary button on Home, no box. Same wording as now.

### 3.6 Texture
Grain only on page backgrounds, at 0.05 opacity. Never on cards, buttons, photos, the counter circle, or the hills' dark band. Do not use a full-screen filter. Remove it if it hurts legibility, performance, or video quality.

### 3.7 Loading and error states
- Loading: the chosen photo stays in the same frame, with a soft shimmer and "Looking at your item..." in an `aria-live="polite"` region. Reduced motion: no shimmer. Nothing may jump when the result arrives.
- Rate-limited, paused, offline, and generic errors use the Not-recognized layout (section 5.4): friendly message in a card, one primary action ("Try again"), one secondary at most. Remove redundant buttons such as "Start over."

### 3.8 Photos
Every photo preview uses `object-fit: cover`, so black bars from letterboxed or dark images never show. Apply the frame on Ready to check, Result, and the loading state, so the photo does not change appearance between screens.

### 3.9 Contrast
Verify every text and background pair with a contrast checker. Body text 4.5:1, large text (18 px bold or 24 px) and UI components 3:1. My own rough calculations, to be verified: navy on `#8FD6A0` about 8:1; navy on `#4FA77F` about 4.6:1; muted ink on `#4FA77F` about 3.7:1 (fails); white on `#4FA77F` about 2.9:1 (fails); navy on `#1F5C58` about 1.8:1 (fails); white on `#1F5C58` about 7.7:1; brand teal on `#4FA77F` about 1.8:1 (fails).

---

## 4. Copy changes (approved)

| Where | Before | After |
|---|---|---|
| Home eyebrow | "Wait before you toss" | removed |
| Home intro | "Snap a photo to see whether to repair, donate, sell, recycle, or toss it." | "Snap a photo, get one clear answer, and find a place nearby." |
| Home "how it works" pills | present | removed (the intro carries the steps) |
| Sample labels | "Worn sneakers", "Fallen leaf", "Frayed cable" | "Sneakers", "Glass jar", "Frayed cable" |
| Map button labels | "Find ... near me" | Donate: "Find donation centers"; Repair: "Find repair shops"; Recycle: "Find a drop-off"; Sell: "Find places to sell" (search URLs unchanged) |
| Ready to check body | "We will suggest whether to repair, donate, sell, recycle, or toss it." | "We’ll suggest whether to repair, donate, sell, recycle, or toss it." |
| Not recognized tips | current | "Center one item in the frame", "Show the whole item in good light", "Remove clutter from the background" |
| Recap recent list | stored text as typed | display only: first letter capitalized (stored values unchanged) |
| Result item and condition | model text | display only: first letter capitalized |

---

## 5. Screen specs

### 5.1 Home
**Desktop (reference: canvas "v2 desktop: Home").**
- Header in the 1040 px container: logo mark + Cyclefied wordmark (Fraunces) left, counter circle right.
- Two columns, gap 64 px, vertically centered: left about 520 px, right fills the rest.
- Left: hero headline (60 px, Fraunces, "Don’t throw / it yet."), intro (17 px, muted, max-width 440 px), full-width primary button "Take or upload a photo" (camera icon), the outcome legend (gap 18 px), the privacy note (muted, with lock icon).
- Right: sample card (cream card, padding 22 px) titled "No item handy? Try a sample" with three tiles about 132 px (rounded 16 px, `object-fit: cover`, label under each, 13 px bold). Each tile is a real button with `aria-label="Try sample: {label}"`.
- Hills 220 px. Balance the block so there is at most about 150 px of dead gradient above the hills.

**Phone (reference: "v2 phone: Home").** Header, hero (44 px), intro, primary button, one-line legend (gap 12 px, must fit at 360 px without wrapping), privacy note, then the sample card (tiles about 96 px). Hills 150 px.

**Samples:** same behavior as before. A sample click goes through the same handler as a real upload, nothing is cached or faked, and sample scans are **not counted** (UI-layer flag only; do not edit `lib/history.ts`).

### 5.2 Ready to check
**Desktop.** Header (Back with chevron, counter circle). Two columns (same grid as Result): left, the framed photo (tilted, `object-fit: cover`, max-height about 440 px); right, a cream card containing the title "Ready to check" (28 px, Nunito 800), the body sentence (copy in section 4), the primary button "Check what to do," and the secondary button "Choose another photo." Hills 140 px.
**Phone.** Header, framed photo about 170 px tall, then the card (title, sentence, both buttons), hills 110 px. Both buttons must be visible without scrolling at 390 x 844.

### 5.3 Result
**Desktop (reference: "v2 desktop: Result").** Header (Back, counter circle). Grid 480 px / 1fr, gap 56 px. Left: framed photo (tilt -1.2deg, inner height about 400 px). Right: one cream card (padding 26 x 28) containing, in order: item name (26 px, 800), condition (15 px), "BEST OPTION" eyebrow, outcome icon circle (64 px) + outcome word (64 px, Fraunces), reason (17 px), the "Or you could" plain line, the primary map button, the secondary "Try another item," and the disclaimer ("AI can be wrong. Check local rules."). Nothing pinned to the bottom of the window. Hills 140 px. The "Sample photo" tag, when shown, sits over the photo's top-left corner.
**Phone (reference: "v2 phone: Result").** Single column: header, framed photo (**170 px tall**, tilt -1deg, 8 px side margin so the tilt never causes horizontal scroll), then the card (padding 16 x 18, outcome word 44-48 px, reason 14.5 px). The outcome, the reason, and both buttons must all be visible on the first screen at 390 x 844, and the map button label must fit on one line at 360 px. Hills 110 px.
For every outcome (repair, donate, sell, recycle, trash): the icon circle and its icon stay legible (light outcome colors use a navy icon), and the map button is hidden for trash.

### 5.4 Not recognized
**Desktop.** Header in the 1040 px container (the counter circle must not move). Content in a centered 520 px column: a row with a **96 px thumbnail** of the analyzed photo (rounded 16 px, meaningful alt text) and the heading "I couldn’t tell what this is" with "Nothing was counted. Try again with a clearer photo." No "?" icon. Below: the tips card (three rows with check icons), the primary "Try another photo" (opens the photo picker directly, reusing the existing input), the disclaimer. Hills 140 px.
**Phone.** Same content stacked: thumbnail, heading (26 px), text, tips card, button, disclaimer. Hills 110 px.
An unrecognized result must still not change the counter.

### 5.5 Your impact
**Desktop (reference: "v2 desktop: Your impact").** Header: Back only (the 1040 px container). Eyebrow "YOUR IMPACT" and the headline "N items kept out of the trash" (Fraunces, 40 px). Grid 480 px / 1fr, gap 48 px:
- Left, one cream card: the donut (180 px, center number in Fraunces, "kept out" below), then a breakdown of four plain rows (dot, outcome, count, thin dividers; **zero rows dimmed to about 50%**), then a divider and the stat: a big "86%" in Fraunces with the caption "of your scans (6 of 7) were steered away from the trash."
- Right: a cream card "RECENTLY KEPT OUT" with up to 5 rows (dot, name with ellipsis on overflow, outcome label in muted text); below it a quiet underlined "Reset my count" text button (**keep the confirmation step**) and the footnote "Saved on this device only. Clearing your browser data resets it."
Hills 140 px.
**Phone (reference: "v2 phone: Your impact").** Headline breaks as "N items kept out / of the trash" (28 px). One cream card with the donut (130 px) beside the breakdown, then the stat row (30 px percentage with caption). Then the recent list (3 rows), the reset button, the footnote. Hills 110 px.
Donut segments are computed from the stored counts (skip zero segments, 4 px gaps between segments, track color `#E3EEE8`); the `aria-label` spells out the numbers. Empty state: an empty ring with "0" and "Scan something to start your count."

---

## 6. Phases

### Phase 1: Foundation and Home (branch `v2-foundation`, tag `v1.1.0-pre-v2-foundation`)
1. Add the tokens, the grain file and layer, the shared page wrapper (background plus grain plus hills), the 1040 px header grid, the cream card, the photo frame, the button styles, the legend and plain-line components, and the single `HillsIllustration` with `layers` and `height` props (all layers for now).
2. Add Fraunces through `next/font/google` and apply it only where section 3.2 allows.
3. Rebuild Home (desktop and phone) per 5.1, including the copy changes and the new sample set.
4. Replace the old hills, the old blue wave, and the mountains with the shared component wherever they are used (later phases finish the screens that still use them).

**Checkpoint 1**
- [ ] Widths 360, 390, 768, 1280, 1440, 2560: no white side bands, no horizontal scroll, no overlap, no orphaned words in the headline or intro
- [ ] The outcome legend fits on one line at 360 px; the privacy note is visible and does not overlap the hills
- [ ] A sample click returns a real result and is not counted; a real scan is counted
- [ ] Off-limits files untouched; lint, typecheck, tests, build pass from a clean `.next`

### Phase 2: Ready to check, Result, Not recognized (branch `v2-screens`, tag `v1.1.0-pre-v2-screens`; start after Phase 1 is merged)
1. Build Ready to check (5.2), Result (5.3), and Not recognized (5.4), plus the loading, rate-limited, paused, and offline states (3.7).
2. Update the map button labels in `lib/mapLinks.ts` and its tests (labels only).
3. Make Back show the chevron on every screen.

**Checkpoint 2**
- [ ] The counter circle is in the same position on Home, Ready, Result, and Not recognized at every desktop width
- [ ] Phone Result: outcome, reason, and both buttons visible without scrolling at 390 x 844; map label on one line at 360 px
- [ ] All five outcomes render correctly; the map button is hidden for trash
- [ ] The photo uses the same frame across Ready, loading, and Result with no jump; a dark or letterboxed photo shows without black bars
- [ ] Unrecognized still does not change the counter; every state tested (idle, ready, loading with network throttling, result, not recognized, error)
- [ ] Off-limits files untouched; lint, typecheck, tests, build pass

### Phase 3: Your impact (branch `v2-impact`, tag `v1.1.0-pre-v2-impact`; start after Phase 2 is merged)
1. Build Your impact per 5.5 (desktop two-column, phone single card), including the empty state and display-only capitalization.
2. Make "Reset my count" a quiet text button and confirm it still asks for confirmation.

**Checkpoint 3**
- [ ] Test with 0 items, 1 item, and several outcomes (for example 4 donate and 2 recycle): segments add up to the total; zero rows dimmed
- [ ] Phone: headline never orphans a word; the donut and breakdown sit side by side and fit at 360 px
- [ ] A long item name truncates with an ellipsis instead of wrapping
- [ ] Off-limits files untouched; lint, typecheck, tests, build pass

### Phase 4 (optional): Green descent (branch `v2-descent`, tag `v1.1.0-pre-v2-descent`; start after Phase 3 is merged)
Idea: as the user goes deeper into the app, the page background steps down through the hill greens, and each screen's bottom edge previews the next shade.

| Screen | Background | Hills shown at the bottom | Text directly on the background |
|---|---|---|---|
| Home | sky gradient (unchanged) | all four layers | navy |
| Ready to check | `#8FD6A0` | front `#4FA77F` and band `#1F5C58` only | navy |
| Result and Not recognized | `#4FA77F` | one dark `#1F5C58` rolling layer plus the band | navy, 16 px bold or larger |
| Your impact | `#1F5C58` | none | white or cream `#FFFDF8` (eyebrow in `#9ED99B`) |

Rules:
1. **All content sits on cream cards** (already required in 3.3). Nothing but Back, the title, and the logo may sit on the colored page. Teal eyebrows, brand-colored text, outcome circles, and the donut must be on cards, because they fail contrast on `#4FA77F` and `#1F5C58`.
2. **Counter circle on green screens:** white fill, navy number, 3 px **navy** ring (teal on Home stays). The ring must meet 3:1 against the page color.
3. **Transition:** stack one background layer per screen and cross-fade them (opacity, about 250 ms) when the screen changes. A gradient cannot animate to a solid color, so do not animate `background` directly. With `prefers-reduced-motion`, switch instantly.
4. The grain stays at 0.05 opacity on every page background.
5. Do not change the browser theme color per screen.

**Checkpoint 4 (decision gate, I decide)**
- [ ] Every text and background pair in the table above passes the contrast check (section 3.9)
- [ ] I view all five screens on my phone and on a laptop. If the dark green Your impact screen feels heavy, ship Phase 4 with Your impact kept on the sky gradient (base style). If anything else looks worse than the base, drop Phase 4 and revert to the tag.
- [ ] Off-limits files untouched; lint, typecheck, tests, build pass

---

## 7. Verification matrix (every phase)
- Widths **360, 390, 768, 1280, 1440, 2560**: no horizontal scroll, no overlap, no orphaned words, the hills look right.
- Browsers: Chrome desktop plus my iPhone Safari.
- Lighthouse (mobile): Performance within about 5 points of before, Accessibility at least 90. If Performance drops more, reduce the grain or the hills' size and tell me.
- I smoke-test the Vercel preview: scan a sample, scan a real photo, open the circle, open the recap, tap Back, tap "Try another item."
- I check a 10-second screen recording after uploading it to YouTube (unlisted) to make sure the grain and gradients do not turn blocky.

---

## 8. Documentation
After each phase, update:
1. `visual-guidelines.md`: tokens (section 3.1); the illustration rule (one hills component, no triangles, layer variants); the header grid; the cards rule; the pill rule (chips replaced by the legend); the photo size and "Or you could" plain line (old section 3.6); texture; typography; and, if Phase 4 ships, the descent table.
2. `NOTES.md`: "UI v2, presentation plus approved copy changes. API, prompt, schema, history, and eval untouched; eval not re-run. Sample scans are not counted." Record sample photo sources and licenses, and the checkpoint results.
3. The progress tracker in `blueprint.md`.

## 9. Merge and rollback (every phase)
Push only after I confirm, open a pull request, wait for **CI / verify** and the **Vercel** preview to be green, I smoke-test, I merge, then confirm `main` turns green. **Rollback:** tell me and revert to the phase's pre-change tag. Never patch forward on a broken merge.

## 10. Time-box and priority
Rough estimates: Phase 1 about 3-4 hours, Phase 2 about 3-4, Phase 3 about 2, Phase 4 about 1-2, plus my checking time. I am close to submission and still need the README, written description, Theme paragraph, and demo video. Priority: **Phase 1, then Phase 2, then Phase 3, then Phase 4 only if time remains.** If a phase runs past twice its estimate, merge what works, drop the rest, and stop. Do not start a phase I have not asked for.

## 11. Optional extras (only after all phases, only if I ask)
- A client-side "this photo looks very dark" warning before sending, to save quota.
- A one-time hint on the counter circle the first time it increments.
- The static landing page (a separate spec).

## 12. Ask me before you
- touch any off-limits file, add a dependency, or download anything
- change copy that is not listed in section 4
- skip a checkpoint, or merge anything
- continue after two failed attempts at the same fix (stop, explain what you tried, and propose another approach)
