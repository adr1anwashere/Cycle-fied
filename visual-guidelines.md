# visual-guidelines.md: Cyclefied

> The look and feel rulebook. Read with `agent.md` and `blueprint.md`.
> Visual reference: the UI mockup canvas (Home, Result, Not recognized, Recap).
> If the AI IDE is unsure how something should look, it follows this file. It does not invent a new style.

---

## 1. Visual personality

**Calm, hopeful, light.** Soft sky-to-mint gradients, rounded shapes, friendly type, and layered nature illustrations (hills, forest, waves). The app should feel like a gentle nudge, never a lecture.

| Is | Is not |
|---|---|
| Soft, rounded, airy | Sharp, dense, corporate |
| Optimistic and encouraging | Guilt-driven or preachy |
| One clear action per screen | Cluttered with options |
| Illustrated and organic | Stock-photo heavy or neon "eco" clichés |

### 1.1 Brand: name, tagline, logo

- **Name:** Cyclefied (one word, capital C, never all caps or lowercase in headings).
- **Tagline:** "Don't throw it yet." It appears as the hero headline on Home, in the README subtitle, and in the social preview title ("Cyclefied: don't throw it yet").
- **Logo mark:** a circular arrow (a loop that almost closes) with a small leaf inside, drawn as a single-color stroke icon on a 24 px grid (the same style as the other icons). It says "kept in the cycle" without looking like a generic recycling symbol.
- **Wordmark:** "Cyclefied" in Nunito 800, navy `--ink`, set to the right of the mark with an 8 px gap (mark 26 px, text 16-17 px).
- **Clear space:** keep at least half the mark's height free around the logo. Minimum mark size 20 px.
- **Favicon and app icon:** the mark in white on a solid `--brand` rounded square (circle for the favicon).
- **Do not:** recolor the mark outside `--ink`, `--brand`, or white; stretch or rotate it; add shadows or gradients; place it over a busy illustration.

---

## 2. Design tokens

Define these once as CSS variables (or in the Tailwind theme). Never hard-code a color in a component.

### 2.1 Colors

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#1F2A5A` | Headlines, primary text, navy accents |
| `--ink-muted` | `#2F3B6B` | Body copy, secondary text |
| `--brand` | `#0F7A66` | Primary buttons, links, progress, "BEST OPTION" label |
| `--brand-ring` | `#0F7A66` | Counter circle border |
| `--sky` | `#8FD3F4` | Top of the Home gradient |
| `--sky-soft` | `#CFEFFA` | Result wave, Recap header wash, icon backgrounds |
| `--mint` | `#BFE9DB` | Middle of the Home gradient |
| `--mint-soft` | `#DDF3D5` | Soft chips, Home gradient bottom |
| `--surface` | `#FFFFFF` | Cards, result and recap backgrounds |
| `--surface-tint` | `#EEF8F3` | Subtle pills (fallback option row) |
| `--track` | `#E3EEE8` | Empty donut ring, progress tracks |
| `--divider` | `#E6EFEA` | Hairlines inside cards |
| `--hill-1` | `#CDEFC8` | Illustration, back layer |
| `--hill-2` | `#8FD6A0` | Illustration, middle layer |
| `--hill-3` | `#4FA77F` | Illustration, front layer |
| `--forest` | `#1F5C58` | Illustration, trees and foreground strip |

**Outcome colors** (used in the recap donut, legend dots, and result icons):

| Outcome | Color | Icon color on top of it |
|---|---|---|
| Repair | `#0F7A66` | White |
| Donate | `#1F2A5A` | White |
| Sell | `#7CC4E8` | Navy `#1F2A5A` |
| Recycle | `#9ED99B` | Navy `#1F2A5A` |
| Trash | `#9AA8A0` (never shown in the donut; the recap shows only kept-out items) | Navy |

**Color rules**
- **Never use color as the only signal.** Every outcome also has a text label and an icon.
- Outcome colors differ in lightness as well as hue (two dark, two light), so they stay distinguishable for color-blind users.
- White text only on `--brand` or `--ink`. On light colors (`--sky`, `--mint`, sell, recycle) use navy text.
- The brand teal with white text is roughly 5:1 contrast. Verify any new pairing with a contrast checker; body text must reach 4.5:1 and large text 3:1.

### 2.2 Typography

**Pairing:** **Fraunces** for display (`--font-display`, weights 700 and 800, `display: "swap"`, `letter-spacing: -0.01em`), **Nunito** (`--font-nunito`, weights 400, 600, 700, 800) for everything else. Both are loaded via `next/font/google` (never `<link>` tags).

**Elements using Fraunces (`--font-display`):**
- Home hero headline (*"Don't throw it yet."*)
- Result outcome word (*Repair*, *Donate*, *Sell*, *Recycle*, *Trash*)
- Recap headline (*"N items kept out of the trash"*) and donut center number
- Cyclefied wordmark

All other text stays in Nunito (buttons, chips, body text, labels, item names, the counter circle number, the Not-recognized screen, and error messages).

| Role | Size / line height | Weight |
|---|---|---|
| Hero headline (Home) | 46 / 1.02 | 800 |
| Result recommendation word | 50 / 1.0 | 800 |
| Screen title | 28-34 / 1.1-1.15 | 800 |
| Item name | 20 / 1.2 | 800 |
| Body | 16 / 1.45 | 400-600 |
| Button label | 16-17 | 700 |
| Small label / chip | 13-14 | 700 |
| Eyebrow label (e.g., BEST OPTION) | 12-14, letter-spacing 0.06-0.08em, uppercase | 800 |
| Legal / disclaimer | 12 / 1.4 | 400-600 |

Rules: minimum text size is 12 px. Headlines are sentence case. No more than two font weights in any one card.

### 2.3 Spacing, shape, and elevation

- **Spacing scale:** 4, 8, 12, 14, 16, 20, 24, 28 px. Screen side padding is **28 px** on gradient screens (Home, Recap, Unrecognized) and top/bottom 24 px.
- **Radii:** pill buttons 27 px (height 54), cards 20-24 px, small chips full-round, phone frame 36 px.
- **Tap targets:** at least **44 × 44 px**. The counter circle is 48 px.
- **Elevation:** almost flat. Cards sit on soft shadows only where they float over a gradient: `0 2px 12px rgba(31,42,90,0.08)`. No hard borders except dividers.

---

## 3. Components

### 3.1 Primary button
- Pill, height 54-56, full width of the content column, background `--brand`, white label, weight 700.
- One primary button per screen.
- Optional leading 22 px icon (e.g., map pin) with an 8 px gap.
- States: pressed darkens slightly; disabled drops to 50% opacity with `aria-disabled`; loading replaces the label with "Looking at your item..." and a small spinner (static dots if reduced motion is on).

### 3.2 Secondary button
- Same shape, background `rgba(255,255,255,0.9)`, navy label.

### 3.3 Back / text button
- 44 px tall, no background, navy label with a chevron-left icon.

### 3.4 Chip
- Height 32-36, full radius, background `rgba(255,255,255,0.7)`, navy 13-14 px bold text. Used for the five outcome previews on Home.

### 3.5 Counter circle (the impact tracker)
- A **48 px circle**, white fill, **3 px `--brand` border**, navy number centered, weight 800, 18 px. **No label, no text, just the number.**
- Sits top-right in the header of every screen except Recap.
- It is a real `<button>` with `aria-label="13 items kept out of the trash. Open recap"` (update the number).
- Tapping opens the Recap screen.
- Numbers above 99 display as `99+`.
- When it increases after a result, do a brief scale pulse (1.0 -> 1.15 -> 1.0 over ~300 ms). Skip the animation if `prefers-reduced-motion` is on.
- It counts only **kept-out items** (repair, donate, sell, recycle).

### 3.6 Result card
Order, top to bottom: back button + counter circle, photo preview (150 px, radius 24), item name and condition, **BEST OPTION** eyebrow, outcome icon circle (56 px) beside the huge outcome word, one-sentence reason, "Or you could: ..." pill (44 px, `--surface-tint`), then, anchored at the bottom over the wave, the "Find ... near me" primary button and the disclaimer.

### 3.7 Recap screen (opened from the counter circle)
Order, top to bottom:
1. Back button
2. Eyebrow "YOUR IMPACT" and headline "N items kept out of the trash"
3. **Donut chart** (200 px): segments for repair, donate, sell, recycle in the outcome colors, 24 px stroke, 4 px gaps between segments, the big number centered inside with "kept out" below it
4. **Legend:** 2 x 2 grid of white pills, each with a colored dot, the outcome name, and its count
5. One sentence: "81% of your scans (13 of 16) were steered away from the trash."
6. **Recently kept out:** white card listing the latest items (dot, item name, outcome label), showing up to 3 rows on screen, scrollable for more
7. Footnote: "Saved on this device only. Clearing your browser data resets it."

Empty state (no items yet): replace the donut with an empty ring (`--track`) containing "0", and the line "Scan something to start your count."

Draw the donut with **inline SVG** (stroke-dasharray circles), not a chart library. Segment length is `count / total x circumference`. Add an `aria-label` that spells out the numbers, because a screen reader cannot read the graphic.

### 3.8 Tips card (Not recognized)
White card, radius 22, soft shadow, rows 52 px tall separated by `--divider`, each with a 20 px teal check icon and a 15 px semibold line.

### 3.9 Disclaimer and privacy text
12-13 px, `--ink-muted`, centered or left-aligned beneath the main content. Always visible, never hidden behind a tap.

---

## 4. Illustration

Illustrations are **simple vector shapes drawn inline as SVG** (no image files, no external assets).

- **Hills (Home):** three overlapping smooth hill layers (`--hill-1`, `--hill-2`, `--hill-3`) plus a dark strip of triangular trees (`--forest`) along the bottom, about 290 px tall, pinned to the bottom edge.
- **Waves (Result):** two stacked soft wave layers (`--sky-soft`, then a lighter mint-blue) rising behind the action button, about 190 px tall.
- **Mountains and forest (Not recognized):** two angular mountain layers (`--hill-1`, `--hill-2`) and a forest strip, about 250 px tall.
- **Recap:** no illustration. The donut is the hero.
- Mark every illustration `aria-hidden="true"`. They are decoration.
- Illustrations never carry text, and no text sits directly on a busy illustration. Text goes above the artwork or on a white card.
- Build each illustration as one reusable React component with a `className` prop so it can be positioned absolutely.

### Icons
- Stroke icons on a 24 px grid, 1.8-2.2 px stroke, round caps and joins.
- Needed: camera, loop-and-leaf (logo), chevron-left, wrench (repair), heart (donate), tag (sell), recycle loop (recycle), trash can, map pin, check, help circle.
- Decorative icons get `aria-hidden="true"`. Icon-only buttons get an `aria-label`.
- No emoji in the interface.

---

## 4.1 Texture

- **Grain asset:** `public/textures/grain.svg` (200 x 200 px `feTurbulence` fractal noise converted to grayscale; never use `data:` URIs due to CSP).
- **Placement:** Use as a tiled CSS background (`background-size: 200px`) on a single dedicated, `aria-hidden="true"`, `pointer-events-none` layer at the page-background level (`z-0`), below all content and illustrations. Never use a full-screen CSS or SVG filter.
- **Opacity limit:** **4-6%** (0.04-0.06). Keep it barely perceptible — soft depth, not noise.
- **Where allowed:** Full-bleed gradient backgrounds only (Home sky-to-mint gradient, Recap `--sky-soft` wash, Not-recognized gradient).
- **Where NOT allowed:** Result screen (white), cards, pills, buttons, inputs, photos, or the hills' dark foreground band (`#1F5C58`).
- **Hills and mountains:** Each layer may use a subtle vertical gradient and a faint 1 px white ridge line (`stroke-opacity` ~0.6 back, ~0.5 middle, ~0.4 front).
- **Removal rule:** Remove the grain layer immediately if it hurts text legibility, mobile performance, or screen-recording / video compression quality.

---

## 5. Screen layouts

Design at **390 x 844** first. Use fluid widths so 360 px phones and larger screens also work, centered in a max-width column of about 480 px on desktop.

| Screen | Background | Header | Hero | Bottom |
|---|---|---|---|---|
| Home | Sky -> mint -> soft green gradient | Cyclefied logo mark + wordmark, counter circle | "Wait before you toss" + tagline headline ("Don't throw it yet") + one-line pitch | Primary and secondary buttons, outcome chips, privacy note, hills |
| Result | White | Back, counter circle | Photo, item, outcome | Wave + "Find ... near me" button + disclaimer |
| Not recognized | White -> mint-soft | Back, counter circle | Help icon, headline, "Nothing was counted" | Tips card, retry button, disclaimer, mountains |
| Recap | `--sky-soft` fading to white | Back | Donut + legend | Recent list, footnote |

**Other states to build** (use the same components): loading, rate-limited ("Busy right now, try again in a minute"), service paused, offline/network error, empty recap.

---

## 6. Motion

- Keep it subtle: counter pulse, soft fade (150-200 ms) between screens, button press feedback.
- Loading uses a gentle looping indicator, not a jarring spinner.
- Wrap all non-essential animation in `@media (prefers-reduced-motion: no-preference)`.
- No auto-playing or looping decorative animation on illustrations.

---

## 7. Accessibility checklist (visual)

- [ ] Body text contrast >= 4.5:1, large text >= 3:1
- [ ] Every outcome has a label and an icon, not color alone
- [ ] All tap targets >= 44 px
- [ ] Visible focus ring on every interactive element (2 px `--ink` outline with 2 px offset)
- [ ] The counter circle and donut have descriptive `aria-label`s
- [ ] Loading and results announced through an `aria-live` region
- [ ] Layout works at 360 px width and at 200% zoom
- [ ] Motion respects reduced-motion settings

---

## 8. Implementation notes for the AI IDE

Suggested CSS variables (adapt to the Tailwind theme):

```css
:root {
  --ink: #1F2A5A;
  --ink-muted: #2F3B6B;
  --brand: #0F7A66;
  --sky: #8FD3F4;
  --sky-soft: #CFEFFA;
  --mint: #BFE9DB;
  --mint-soft: #DDF3D5;
  --surface: #FFFFFF;
  --surface-tint: #EEF8F3;
  --track: #E3EEE8;
  --divider: #E6EFEA;
  --hill-1: #CDEFC8;
  --hill-2: #8FD6A0;
  --hill-3: #4FA77F;
  --forest: #1F5C58;
  --outcome-repair: #0F7A66;
  --outcome-donate: #1F2A5A;
  --outcome-sell: #7CC4E8;
  --outcome-recycle: #9ED99B;
}
```

- Use `next/font` to load Nunito. Do not link the font from a `<link>` tag at runtime.
- Build reusable components: `PageShell`, `CreamCard`, `PhotoFrame`, `CounterCircle`, `RecapView`, `DonutChart`, `OutcomeIcon`, `HillsIllustration`, `OutcomeLegend`, `OrYouCouldLine`, `BackButton`.
- Map outcomes to colors, icons, and labels in **one** file (`lib/outcomes.ts`), so the card, legend, and donut can never disagree.

---

## 8.1 Unified UI v2 System (overrides earlier section drafts where different)

- **Tokens (`app/globals.css`):** Cream card fill `--paper-card: rgba(255, 253, 248, 0.94)` (radius 24 px, `--shadow-card: 0 2px 12px rgba(31, 42, 90, 0.10)`, no border); photo frame `#FFFFFF` (padding 14 px desktop / 10 px phones, radius 6 px, `--shadow-photo: 0 6px 18px rgba(31, 42, 90, 0.16)`, tilt `-1.2deg` desktop / `-1deg` phones); secondary button border `--btn-secondary-border: #d5ded7`; grain opacity `--grain-opacity: 0.05`.
- **Single illustration (`HillsIllustration`):** One parameterized component (`viewBox="0 0 1280 180"`, `preserveAspectRatio="xMidYMax slice"`, `layers` and `height` props) used across all screens instead of waves or triangles. Base heights: Home 220 px desktop / 150 px phone; all other screens 140 px desktop / 110 px phone.
- **Header grid (`PageShell`):** One `1040 px` centered container on every screen (logo or `Back` with chevron left, `CounterCircle` right) with 20 px side padding on phones and 28 px on desktop so the counter circle never shifts between screens.
- **Screen layouts (v2 Phase 2):** Ready to check, Loading, and Result share the two-column desktop grid (`480 px` left sticky `PhotoFrame` + `1fr` right `CreamCard`, `56 px` gap) and `170 px` framed photo height on phones so photos never jump across states. Not recognized and error states use the centered `520 px` column (`96 px` thumbnail + heading above a `CreamCard` holding tips/message, primary action, optional secondary action, and disclaimer; no `"?"` icon and no `"Start over"` button).
- **Map button labels (`lib/mapLinks.ts`):** Donate `"Find donation centers"`, Repair `"Find repair shops"`, Recycle `"Find a drop-off"`, Sell `"Find places to sell"` (search URLs unchanged).
- **Your impact screen (v2 Phase 3):** Built on `PageShell` (Back only, no counter circle). Phone headline breaks cleanly as `"N items kept out / of the trash"` (`28 px` Fraunces; `40 px` desktop); `DonutChart` (`130 px` phone beside breakdown, `180 px` desktop above breakdown), four plain outcome rows (zero rows dimmed to 50% opacity), Fraunces percentage stat (`30 px` / `36 px`), `CreamCard` recent list (~3 rows phone / ~5 rows desktop with ellipsis truncation and display-only capitalization), and quiet underlined `"Reset my count"` text button with confirmation inside a `CreamCard`.
- **Green descent (v2 Phase 4):** Stacked background and hill layers in `DescentBackdrop` cross-fade via opacity (`250 ms`, instant under `prefers-reduced-motion`) across screens while keeping 5% grain and unchanged `themeColor`:
  - **Home:** sky gradient (`#8FD3F4 -> #BFE9DB -> #DDF3D5`), all four hill layers, navy header ink (`8.00:1`+), teal `CounterCircle` ring.
  - **Ready to check / Loading:** `#8FD6A0`, `front` (`#4FA77F`) + `band` (`#1F5C58`) layers only, navy header ink (`8.00:1`), navy `CounterCircle` ring.
  - **Result / Not recognized / Error:** `#4FA77F`, one dark `#1F5C58` rolling layer + band, navy >= 16 px bold header/title ink (`4.66:1`), navy `CounterCircle` ring (`4.66:1`).
  - **Your impact:** `#1F5C58`, no hills, cream `#FFFDF8` Back/headline (`7.57:1`), `#9ED99B` eyebrow (`4.71:1`), all body/actions/footnote on `CreamCard` (`12.42:1`+).
- **About (`/about`):** Static single-column (`680 px`) scroll story descending through 5 full-bleed bands separated by rolling hill dividers (`sky gradient` Why Cyclefied framed in `min-h-[88dvh]` above the fold → `#CDEFC8` How it works → `#8FD6A0` How well it works → `#4FA77F` Privacy → `#1F5C58` What it can't do + footer), with `ScrollReveal` (`opacity` + `18 px` rise once on scroll, instant under `prefers-reduced-motion`), 5% grain behind the bands, `Back` link to `/`, and accessible from the `CounterCircle` 2-option menu (`Your impact` / `About & privacy`, chevron cue, hover on desktop and tap on touch).
- **Cards rule & pill rule:** Body text, buttons, eyebrows, and data live on `CreamCard` surfaces. Pills are reserved for interactive controls (`Primary` 54–56 px, `Secondary` 50–54 px, sample tiles); informational UI uses `OutcomeLegend` (10 px colored dot + 13 px bold navy label on one line, 12 px phone / 18 px desktop gaps), `OrYouCouldLine` (10 px dot + plain text), and a bare `12 px` privacy line with `LockIcon`.
- **Photos:** Always render with `object-fit: cover` inside `PhotoFrame` across Ready, Loading, and Result so photos never letterbox or jump.
- **Texture:** `public/textures/grain.svg` tiled at `200 px`, `0.05` opacity behind page backgrounds only — never on cards, buttons, photos, counter circle, or `#1F5C58` band.
- **Typography:** `Fraunces` (`--font-display`) strictly for Home hero (`"Don't throw / it yet."` with explicit break, 60 px desktop / 44 px phone), Cyclefied wordmark, Result outcome word (64 / 48 px), Your impact headline, donut center number, and big stat percentage; `text-wrap: balance` on multi-line headings and Home intro.

---

## 9. Do and don't

**Do**
- Keep one primary action per screen
- Lead with the answer (the outcome word is the biggest text on Result)
- Use plain, warm language ("Wait before you toss")
- Keep illustrations at the screen edges, with content above them

**Don't**
- Add gradients to buttons, glossy effects, or heavy drop shadows
- Use red for "trash" or any guilt-inducing imagery
- Put text over illustrations
- Introduce new colors, fonts, or icon styles without updating this file
- Show raw model output, error codes, or technical text to users
