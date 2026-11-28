# ui-upgrade.md: Cyclefied UI upgrade (desktop layout, samples, texture, typography)

> Handoff spec for the coding agent. Read `agent.md`, `visual-guidelines.md`, `blueprint.md`, and `NOTES.md` first, then this file.
> This work happens AFTER Phase 10. It is **presentation only**. It replaces all earlier ad-hoc polish prompts.
> Visual reference: the UI mockup canvas (boards 1-6): https://claude.ai/artifact/UB4PeSm5fkkro5VniUu9Ss (phone screens 1-4, desktop Home 5, desktop Result 6). If you cannot open it, follow the specs below.

---

## 0. Ground rules (apply to every phase)

1. **Presentation only.** Do not change behavior, data, or logic.
2. **OFF-LIMITS** (stop and ask me if you think one needs to change): `app/api/analyze/`, `lib/prompt.ts`, `lib/schema.ts`, `lib/gemini.ts`, `lib/history.ts`, `package.json`, `package-lock.json`, everything in `eval/`.
3. **No new dependencies.** No downloading images, fonts, or files from the internet. (`next/font/google` is allowed because it ships with Next.js.)
4. **One phase = one branch**, created from an up-to-date `main`, tagged first for rollback (see each phase). Never work on `main`.
5. **Small steps.** Explain each change in plain English. I do not write code.
6. **Mobile must keep working.** Phone layouts stay as they are unless a phase says otherwise.
7. **Accessibility stays intact:** contrast per `visual-guidelines.md`, 44 px tap targets, visible focus, `aria-hidden` on decoration, `prefers-reduced-motion` respected.
8. **Before every commit:** run `rm -rf .next`, then `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. All four must pass from a clean state.
9. **Never commit, push, or merge until I confirm.** Before any push, remind me to run `git status` and confirm `.env.local` is not listed.
10. **Verify with `git diff --stat`** that no off-limits file changed.
11. **Stop at the end of each phase** and wait for me. Report in plain English: what changed, which files, what to test.

---

## 1. Prerequisites (check before Phase A, report the result)

- [ ] The earlier desktop-polish pull request is merged and CI on `main` is **green**.
- [ ] A real upload works on a Vercel **preview** deployment. If the preview shows "Something went wrong analyzing that photo," the likely cause is that `GEMINI_API_KEY` is not enabled for the **Preview** environment in Vercel. Tell me. Do NOT change API code to work around it.
- [ ] Sample photos exist in `public/samples/` (`sample-1.jpg`, `sample-2.jpg`, `sample-3.jpg`), are my own or CC0, are resized to about 1024 px, are under about 200 KB each, and contain no faces or personal information. If they are missing, stop and ask me for them and for three short labels. Record their source and license in `NOTES.md`.
- [ ] Working tree clean (`git status`).

---

## 2. Design tokens used by this spec

| Token | Value |
|---|---|
| Ink (headlines) | `#1F2A5A` |
| Ink muted (body) | `#2F3B6B` |
| Brand teal (buttons, ring) | `#0F7A66` |
| Sky | `#8FD3F4` |
| Mint | `#BFE9DB` |
| Soft green | `#DDF3D5` |
| Sky soft (wave, Recap wash) | `#CFEFFA` |
| Surface tint | `#EEF8F3` |
| Hill layers | back `#CDEFC8`, middle `#8FD6A0`, front `#4FA77F`, band `#1F5C58` |
| Hill gradients (top to base) | back `#E2F8DD` to `#CDEFC8`; middle `#A9E4B6` to `#8FD6A0`; front `#62BC94` to `#4FA77F` |
| Home page gradient | `linear-gradient(180deg, #8FD3F4 0%, #BFE9DB 55%, #DDF3D5 100%)` |
| Card shadow | `0 2px 12px rgba(31,42,90,0.08)` |
| Floating card fill | `rgba(255,255,255,0.72)` |

---

## Phase A: Layout, samples, hills, loading (branch `tier1-ui`, tag `v1.0.1-pre-tier1`)

### A1. Home hills (replace the current illustration)
- Redraw `HillsIllustration` as smooth, rolling layers. **No triangular trees, no jagged shapes.**
- Reference geometry (viewBox `0 0 1280 180`, `preserveAspectRatio="xMidYMax slice"`, `aria-hidden`, no text on or over it). Each layer is a closed path plus an optional ridge stroke:
  - back: `M0 70 C160 30 320 60 520 74 C720 88 900 40 1280 52 L1280 180 L0 180Z`
  - middle: `M0 108 C180 84 360 100 560 108 C780 118 1000 90 1280 98 L1280 180 L0 180Z`
  - front: `M0 140 C200 124 420 136 640 140 C860 144 1060 128 1280 132 L1280 180 L0 180Z`
  - flat band: `rect y=158 height=22 fill #1F5C58`
- Height: about 180 px on phones, about 240 px from the md breakpoint up. Anchor to the bottom edge, full viewport width.
- Check it looks good at 390, 768, 1440, and 2560 px (phones show only the central part, so keep that part pleasant).
- Texture and ridge highlights come in Phase B. Use plain fills now.

### A2. Home privacy note
- The bottom padding currently sits on the same element as the white background, making the note a tall pale block. Move that spacing to a **wrapper** so the pill is only as tall as its text. It must never overlap the hills. Width about 520 px, centered on desktop.

### A3. Sample photos (new feature, approved)
- Add `lib/samples.ts` with the three samples: `id`, file path, short label, alt text.
- Home shows a "No item handy? Try a sample" card with three thumbnails (112 px tiles on desktop, rounded 16 px, `object-fit: cover`, label under each, 13 px bold). Each is a real `<button>` with `aria-label="Try sample: {label}"`.
- Clicking fetches the file from `/samples/`, turns it into a `File`, and passes it through the **same handler a real upload uses** (client resize, then POST `/api/analyze`). No separate API path, no cached or fake answers.
- **Sample scans must NOT be counted.** Pass a flag in the UI layer; do not edit `lib/history.ts`. The result shows a small "Sample photo" tag.

### A4. Desktop two-column layouts (md and up; phones unchanged)
**Home** (reference: mockup board 5, 1280 x 800)
- Centered container, max-width 1040 px. Header: logo mark + wordmark left, counter circle (48 px) right.
- Two columns, gap about 64 px, top-aligned: left about 520 px, right fills the rest. Use flexible columns (`minmax(0, ...)`) so 768-1024 px widths work.
- Left: eyebrow "Wait before you toss" (16 px, 600), headline "Don't throw it yet." (60 px desktop, line-height 1.02, weight 800), intro (17 px), full-width primary button (56 px, pill), the five outcome chips.
- Right: the sample card (floating card fill and shadow from the token table, 24 px radius, 20-22 px padding).
- Below, centered: a "How it works" row of three pills (40 px tall): camera + "Snap a photo", check + "Get one clear answer", map pin + "Find a place nearby". Plain text, `aria-hidden` icons.
- Privacy pill below that, above the hills.
- Vertically balance the content in the space above the hills: at most about 150 px of dead gradient between content and hills at 1280, 1440, and 2560 px.

**Result** (reference: mockup board 6)
- Container max-width 1040 px. Left column about 480 px: the photo (`object-fit: cover`, 24 px radius, max-height about 440 px, sticky). Right column: item name (26 px, 800), condition (15 px), BEST OPTION eyebrow, outcome icon circle (64 px) + outcome word (64 px, 800), reason (17 px), "Or you could: X" pill (44 px), primary "Find ... near me" button (56 px), secondary "Try another item" (54 px, outlined), disclaimer (12 px).
- **Do not pin the action block to the bottom of the window** at this size. Phones keep the current bottom-anchored layout.
- Wave: full-bleed, anchored to the bottom, about 150 px tall, two flat layers (`#CFEFFA`, `#E4F6F1`). No text on the artwork. No grain on this white screen.
- Display formatting only: capitalize the first letter of item and condition ("Utility jacket"). Do not alter stored data.

**Recap** (md and up)
- Full-bleed wash (`#CFEFFA` fading to white), `min-height: 100dvh`. Two columns (max-width about 880 px): donut + legend + percentage left, "Recently kept out" list right. "Reset my count" is an outlined button (44 px min) with a confirmation step.

### A5. Loading state
- As soon as a photo is chosen, show it where the result photo will appear, with a soft shimmer and "Looking at your item..." in an `aria-live="polite"` region. With reduced motion: no shimmer, static text. The photo must not jump or reload when the result arrives. Keep existing cancel and retry behavior.

### A6. Not-recognized and error screens
- Show a small thumbnail (about 96 px, rounded 16 px, meaningful alt text) of the analyzed photo near the heading.
- Replace the tips with: "Center one item in the frame", "Show the whole item in good light", "Remove clutter from the background".
- "Try another photo" opens the photo picker directly (reuse the existing input).
- Error screen: keep **"Try again"** plus one secondary action ("Choose another photo"); remove "Start over". Center the content on desktop.
- An unrecognized result must still not change the counter.

### Checkpoint A (all must be true before I merge)
- [ ] Widths 390, 768, 1280, 1440, 2560: no white side bands, no horizontal scroll, no overlapping text, hills look good
- [ ] Privacy pill never covers the hills
- [ ] A sample click returns a real result; sample scans do NOT change the counter; real scans do
- [ ] States tested: idle, sample click, loading (throttle the network), result, not recognized, error, recap (empty, one item, several)
- [ ] `git diff --stat` shows no off-limits files
- [ ] Lint, typecheck, tests, and build pass from a clean `.next`
- [ ] Vercel preview smoke test done by me on phone and desktop
- [ ] `NOTES.md` updated: "Tier 1 UI upgrade, presentation plus sample photos. API, prompt, schema, history, and eval untouched; eval not re-run. Sample scans are not counted." Plus sample photo sources and licenses.

---

## Phase B: Texture (branch `texture-pass`, tag `v1.0.2-pre-texture`) — start only after Phase A is merged

Goal: soft depth, not noise. Keep it very subtle.

1. Create `public/textures/grain.svg` (about 200 x 200): `feTurbulence` (`type="fractalNoise"`, `baseFrequency` about 0.9, `numOctaves` 2, `stitchTiles="stitch"`) with a `feColorMatrix` to grayscale. Do not use `data:` URIs (CSP).
2. Use it as a tiled CSS background (`background-size: 200px`) on **one** dedicated absolutely positioned layer at the page-background level: below all content, `pointer-events: none`, `aria-hidden`, **opacity 0.05-0.06**. Never use a full-screen CSS or SVG filter.
3. Apply only to full-bleed page backgrounds: Home gradient, Recap wash, Not-recognized gradient. **Not** on Result (white), and **never** on cards, pills, buttons, inputs, photos, or the hills' dark band.
4. Hills and mountains: give each layer a subtle vertical gradient (token table) and a faint 1px white ridge line (stroke-opacity about 0.6 back, 0.5 middle, 0.4 front). Do not change the shapes.
5. Use one shared card shadow token (`0 2px 12px rgba(31,42,90,0.08)`); no borders on floating cards.
6. Add a short "Texture" section to `visual-guidelines.md` (rules above, 4-6% limit, where allowed and not allowed, remove it if it hurts legibility, performance, or video quality).

**Checkpoint B**
- [ ] No legibility loss, no visible tile seams at 390, 768, 1440, 2560
- [ ] Lighthouse (mobile) Performance within about 5 points of before; if not, reduce or remove the grain
- [ ] I tested on my phone at full brightness and checked a 10-second screen recording after upload to YouTube (unlisted). If it looks blocky, ship without the grain and keep the hill depth
- [ ] Off-limits files untouched; lint, typecheck, tests, build pass

---

## Phase C: Typography (branch `type-pass`, tag `v1.0.3-pre-type`) — start only after Phase B is merged or dropped

Pairing: **Fraunces** for display, **Nunito** for everything else.

1. Load Fraunces with `next/font/google` (not a `<link>` tag): weights **700 and 800 only**, `display: "swap"`, exposed as `--font-display`. Check the Next.js docs for the installed version for exact options.
2. Apply `--font-display` **only** to: the Home hero headline, the Result outcome word, the Recap headline and the donut's center number, and the Cyclefied wordmark. Set `letter-spacing: -0.01em` on those.
3. Do **not** apply it to buttons, chips, body text, labels, item names, the counter circle number, the Not-recognized screen, or error messages.
4. Re-check line breaks at 360, 390, 768, 1440, and 2560 px. Fraunces is wider than Nunito: if the hero wraps badly or overflows on small phones, reduce its size slightly (never clip).
5. Confirm no layout shift when the font loads (use `next/font`'s fallback metrics).
6. Add a "Typography" section to `visual-guidelines.md`: the pairing, which elements use the display font, allowed weights, and "all other text stays in Nunito."

**Checkpoint C**
- [ ] Display font appears only on the elements listed
- [ ] No overflow or ugly wrapping at the five widths; no layout shift
- [ ] Contrast and legibility unchanged
- [ ] Off-limits files untouched; lint, typecheck, tests, build pass

---

## 3. Merge procedure (each phase)

1. Push the branch only after I confirm. Open a pull request.
2. Wait for **CI / verify** and the **Vercel** preview to be green.
3. I smoke-test the preview: scan one item, open the circle, open the recap, tap Back, tap "Try another item" (phone and desktop).
4. I merge. Then confirm the run on `main` turns green and `cycle-fied.vercel.app` still works.
5. Update `NOTES.md` and the progress tracker in `blueprint.md`.

**Rollback:** each phase has a pre-change tag (`v1.0.1-pre-tier1`, `v1.0.2-pre-texture`, `v1.0.3-pre-type`). If a merged phase causes trouble, tell me and revert to that tag instead of patching forward.

---

## 4. Time-box and priorities

I am close to submission. Priority if time runs short: **Phase A first** (it fixes the empty-desktop problem and adds the sample photos), then the hill depth from Phase B, then Phase C. Drop the grain itself if it looks heavy, and never trade the demo video's recording time for polish. Do not start a phase I have not asked for.

---

## 5. Ask me before you

- touch any off-limits file, add a dependency, or download anything
- change copy that appears in the app beyond what is written here
- skip a checkpoint, or merge anything
- continue if two attempts at a fix fail (stop, explain what you tried, and propose another approach)
