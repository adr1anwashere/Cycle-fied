# result-paper.md: Result screen paper treatment (mockup board 7)

> Scope: **the Result screen only**. Nothing else changes.
> Read `agent.md`, `visual-guidelines.md`, and `NOTES.md` first, then this file.
> Visual reference: the UI mockup canvas, board "7. Result, fine paper grain" (https://claude.ai/artifact/UB4PeSm5fkkro5VniUu9Ss). Compare against board 6 (the white version) to see what changes. If you cannot open it, follow the specs below.
> This file overrides the line in `ui-upgrade.md` that says "no grain on Result". Home, Recap, and Not-recognized are not touched by this file.

---

## 0. Ground rules

1. **Presentation only.** No behavior, data, or logic changes.
2. **OFF-LIMITS** (stop and ask me if you think one needs to change): `app/api/analyze/`, `lib/prompt.ts`, `lib/schema.ts`, `lib/gemini.ts`, `lib/history.ts`, `package.json`, `package-lock.json`, everything in `eval/`.
3. **No new dependencies.** Download nothing from the internet. **No stock paper images.** The paper is generated with code (an SVG file you create).
4. **Work on its own branch:** from an up-to-date `main`, run `git tag v1.0.4-pre-paper`, `git push origin v1.0.4-pre-paper`, then create `result-paper`. Never work on `main`.
5. **Small steps,** each explained in plain English. I do not write code.
6. **Before every commit:** `rm -rf .next`, then `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. All four must pass.
7. **Never commit, push, or merge until I confirm.** Before any push, remind me to run `git status` and confirm `.env.local` is not listed.
8. **Run `git diff --stat`** and confirm no off-limits file changed.
9. **Stop when done** and report in plain English: what changed, which files, what to test.

---

## 1. Prerequisites (check and report before starting)

- [ ] `ui-upgrade.md` Phase A is merged (the two-column Result layout, the loading state, and the sample photos exist). If not, stop and tell me.
- [ ] CI on `main` is green and the working tree is clean.
- [ ] I have confirmed I want this treatment (board 7 over the white Result).

---

## 2. What changes (summary)

| Element | Before (white) | After (paper) |
|---|---|---|
| Page background | White | Warm cream with a fine paper grain |
| Answer content | Sits directly on the page | Sits on a solid cream card |
| Photo | Plain rounded rectangle | Framed like a print: white border, soft shadow, tilt of about 1 degree |
| Bottom decoration | Blue wave | Green paper-cut wave (two layers, thin white edge) |

Everything else (copy, outcome logic, buttons, counter circle, loading, errors, the sample tag) behaves exactly as before.

---

## 3. Tokens

| Token | Value |
|---|---|
| Paper base | `#FCF9F2` |
| Paper grain opacity | **0.10** (never above 0.14) |
| Answer card fill | `rgba(255,253,248,0.94)` |
| Answer card radius / padding (desktop) | 24 px / 26 px 28 px |
| Answer card shadow | `0 2px 12px rgba(31,42,90,0.10)` |
| Photo frame fill | `#FFFFFF` |
| Photo frame padding / radius | 14 px / 6 px |
| Photo frame shadow | `0 6px 18px rgba(31,42,90,0.16)` |
| Photo frame tilt | `rotate(-1.2deg)` desktop, `rotate(-1deg)` phones |
| Wave back layer | `#CDEFC8` with a 1px white edge (stroke-opacity 0.7) |
| Wave front layer | `#A9E4B6` with a 1px white edge (stroke-opacity 0.6) |
| Ink / muted ink / brand | `#1F2A5A` / `#2F3B6B` / `#0F7A66` (unchanged) |

Add the paper values to the shared tokens (CSS variables) instead of hard-coding them in components.

---

## 4. Build steps

### 4.1 Paper grain (page background layer)
1. Create `public/textures/paper.svg` (about 200 x 200). Contents: a `feTurbulence` filter (`type="fractalNoise"`, `baseFrequency="0.85"`, `numOctaves="3"`, `seed="3"`, `stitchTiles="stitch"`) followed by a `feColorMatrix` with `type="saturate"` and `values="0"` (grayscale), applied to a rect that fills the tile.
2. Do not use `data:` URIs (our security policy). Reference the file from CSS.
3. Make the Result screen's wrapper `position: relative` with `background: #FCF9F2` and `min-height: 100dvh`, full-bleed on desktop. Add **one** absolutely positioned layer inside it: `inset: 0`, `background-image: url(/textures/paper.svg)`, `background-size: 200px`, `opacity: 0.10`, `pointer-events: none`, `aria-hidden="true"`, at the lowest z-index, below all content.
4. **Never** apply a CSS `filter`, `backdrop-filter`, or SVG filter to the full screen. Only the tiled image layer above.
5. The grain appears **only** behind the page. Never on the answer card, the photo frame, buttons, the counter circle, or the wave.

### 4.2 Answer card
1. Wrap the answer column (item name, condition, BEST OPTION, outcome, reason, fallback pill, buttons, disclaimer) in one solid card using the tokens above.
2. All text sits on the card, never directly on the paper, except the Back button and the counter circle in the header (navy on cream, which has enough contrast).
3. Keep the contents and order exactly as they are now. Buttons keep their current styles.

### 4.3 Photo frame
1. Wrap the photo in a frame using the tokens above. The photo inside uses `object-fit: cover`. Desktop inner height about 400 px (max); phones use an aspect ratio of about 16/10.
2. Apply the tilt to the frame only, and keep the frame from causing horizontal scroll (give the wrapper enough side margin, or clip overflow on the page wrapper). Alt text stays.
3. The loading state (shimmer plus "Looking at your item...") must render **inside this same frame**, and the photo must not jump when the result arrives. With `prefers-reduced-motion`, no shimmer, static text.
4. The "Sample photo" tag, when shown, sits as a small pill over the top-left corner of the photo inside the frame.

### 4.4 Paper-cut wave
1. Replace the blue wave with two layered green waves, full-bleed, anchored to the bottom edge of the page.
2. Reference geometry (viewBox `0 0 1280 140`, `preserveAspectRatio="xMidYMax slice"`, `aria-hidden`):
   - back: `M0 40 C200 6 420 14 640 34 C860 54 1060 38 1280 10 L1280 140 L0 140Z`, fill `#CDEFC8`, plus a ridge line along the same top curve (no fill, white, stroke-opacity 0.7)
   - front: `M0 76 C220 52 440 62 660 74 C880 86 1080 72 1280 54 L1280 140 L0 140Z`, fill `#A9E4B6`, plus a ridge line along its top curve (white, stroke-opacity 0.6)
3. Height about 140 px on desktop, about 110 px on phones. No text on or over the artwork.

### 4.5 Layout
- **Desktop (md and up):** keep the two-column Result layout from Phase A (photo frame left, about 480 px; answer card right). Nothing pinned to the bottom of the window. Keep enough space above the wave that the card never overlaps it.
- **Phones:** single column. Order: header, photo frame, answer card (with the buttons and disclaimer inside it), then the wave as decoration at the bottom. Reserve bottom padding equal to the wave height so nothing overlaps it. Do not bottom-anchor the buttons over the wave.

### 4.6 Typography
- If `ui-upgrade.md` Phase C (Fraunces) is already merged, the outcome word keeps using the display font. If not, leave it as it is. Do not change fonts in this task.

---

## 5. Verification

Check at **390, 768, 1280, 1440, and 2560 px**:
- [ ] No horizontal scroll (the tilted frame must not cause it) and no overlapping elements
- [ ] No text sits directly on the grain except the Back button and counter circle in the header
- [ ] No visible tile seams in the grain
- [ ] The wave is full-width at every size and nothing overlaps it
- [ ] All five outcomes render correctly on the card: repair, donate, sell, recycle, trash. The icon circle and its icon stay legible for each (light outcome colors use a navy icon, per `visual-guidelines.md`), and the "Find ... near me" button is hidden for trash
- [ ] A real scan and a sample scan both work. The loading state shows inside the frame. The counter changes for real scans only
- [ ] Contrast for card text matches `visual-guidelines.md`
- [ ] Lighthouse (mobile) Performance is within about 5 points of before. If it drops more, reduce the grain opacity or tile size, and tell me
- [ ] I check it on my phone at full brightness and on a laptop. I also record a short clip, upload it to YouTube as unlisted, and confirm the grain does not turn blocky after compression
- [ ] `git diff --stat` shows no off-limits files
- [ ] Lint, typecheck, tests, and build pass from a clean `.next`

---

## 6. Documentation

1. Add a short "Paper (Result screen only)" section to `visual-guidelines.md`: the tokens above, the rule that grain is allowed only behind the Result page background (never on cards, buttons, photos, or the wave), the opacity limit (0.10, never above 0.14), and "remove it if it hurts legibility, performance, or video quality."
2. Add a line to `NOTES.md`: "Result paper treatment (presentation only). Grain generated in code (public/textures/paper.svg); no stock images. API, prompt, schema, history, and eval untouched; eval not re-run."

---

## 7. Merge and rollback

1. Push the branch only after I confirm, then open a pull request.
2. Wait for **CI / verify** and the **Vercel** preview to be green.
3. I smoke-test the preview on phone and desktop: scan one item, check the result, tap the circle, open the recap, tap Back, tap "Try another item."
4. I merge. Then check that `main` goes green and `cycle-fied.vercel.app` still works.
5. **Rollback:** if anything looks wrong or slow, tell me and revert to the tag `v1.0.4-pre-paper` instead of patching forward. The white Result is the fallback.

---

## 8. Time-box and fallback

Expect about 1 to 2 hours in total, including my checks. If it is not looking clearly better within **2 hours**, stop, drop the branch, and keep the white Result. A calm white screen is better than a half-finished paper one.

---

## 9. Ask me before you

- touch any off-limits file, add a dependency, or download anything
- change copy, behavior, or any screen other than Result
- skip a check, or merge anything
- continue after two failed attempts at the same fix (stop, explain what you tried, and propose a different approach)
