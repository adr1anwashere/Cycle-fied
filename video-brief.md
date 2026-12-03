# video-brief.md: Cyclefied demo video (edit brief for the coding agent)

> You are acting as a **senior motion graphics editor**. Your job is to cut my supplied footage into the final hackathon demo video for Cyclefied, follow my written script exactly, and design every graphic and motion so the video looks like it was made by the same person who made the app.
> Read `agent.md`, `visual-guidelines.md`, `ui-upgrade-v2.md`, and `NOTES.md` first for the brand, then this brief. I am not a video editor and I do not write code: explain decisions in plain English, and **wait for my approval at every gate**.

---

## 1. Non-negotiables

1. **Length: 2:30 to 2:50 target, 3:00 absolute maximum.** The hackathon requires a demo video of 2 to 3 minutes, uploaded to YouTube or Vimeo. Over 3:00 is a failed deliverable.
2. **Script fidelity.** My script is in an HTML file in the project (find it; if there is more than one candidate, ask which). Every spoken line stays in the script's order. You may trim pauses and obvious flubs. You may not reword, reorder, or invent narration.
3. **The ending swap.** Remove my closing "thanks for watching." Replace it with the clip where I speak about Cyclefied's tagline ("Don't throw it yet."). Cut by **word-level transcript timestamps**, not by eye (see section 8).
4. **Brand match.** Colors, type, shapes, background, and motion must follow section 5. No generic templates, stock transitions, or effects that do not exist in the app.
5. **Real numbers only.** Any metric on screen comes from `NOTES.md` or `eval/results.csv`. If a number is missing, stop and ask me. Never invent, round up, or "fix" a result.
6. **Originals are untouched.** Source footage is read-only. Work on copies and proxies. Never overwrite, rename, or delete anything in my footage folder.
7. **Privacy and secrets.** Before any footage is used on screen, scan it (section 7.4). Nothing sensitive may appear in the final video, including browser tabs, notifications, API keys, personal information, or identifiable faces and license plates.
8. **No unlicensed assets.** No copyrighted music, stock footage, fonts, or sound effects. Use only my footage, original graphics built in code, and free fonts I already use (Nunito and Fraunces, both open licensed).

---

## 2. Inputs (discover them, do not assume)

- **Footage folder:** the new folder of demo videos in the project. List every file and report it.
- **Script:** the HTML file containing my narration and any scene notes.
- **Brand and facts:** `visual-guidelines.md`, `ui-upgrade-v2.md`, `NOTES.md`, `eval/results.csv`, the live app at `cycle-fied.vercel.app`, and the repo.
- **Constraints:** Devpost requires a repo link, this video (YouTube or Vimeo), a written description, and the Theme Track paragraph. Match the video's story to the Theme Track: the waste problem I targeted and how I measured whether it worked.

---

## 3. Tooling and render engine

**Primary engine: HyperFrames.** It defines a video as HTML, CSS, and seekable animation (GSAP), with timing set by `data-*` attributes, and renders deterministic MP4s through headless Chrome and FFmpeg. That matches Cyclefied's web styling, so I can reuse the exact design tokens. Requirements: Node.js 22 or newer and FFmpeg.
- Install the HyperFrames agent skills (`npx skills add heygen-com/hyperframes`) and the GSAP skills (`npx skills add greensock/gsap-skills`), then follow the HyperFrames workflow: plan, write valid HTML, wire seekable animations, add media, **lint, preview, render**.
- Scaffold with `npx hyperframes init`, use `npx hyperframes lint` and `npx hyperframes preview` while editing, and `npx hyperframes render` for exports.
n
**Remotion (secondary).** I asked for Remotion too. Remotion and HyperFrames solve the same problem in two ways (React components versus HTML), so the final export must come from **one** pipeline. Use HyperFrames for the whole timeline. Use Remotion only if there is a specific piece HyperFrames cannot do well, and in that case render that piece to a standalone clip and import it as media. Do not mix engines frame by frame. If you believe Remotion should be the primary engine instead, explain why and wait for my approval. (HyperFrames also provides a skill for porting a Remotion composition to HyperFrames if that is ever needed.)

**Determinism and fonts.** Bundle Nunito and Fraunces **locally** in the project (do not load them from the web at render time) so every render is identical. Use proxies (about 720p) for preview and full-resolution originals for the final render. Add no other dependencies without asking.

---

## 4. Process (every gate waits for me)

### Phase 0: Audit (no edits yet)
1. Run `ffprobe` on every clip and report, per file: duration, resolution, orientation, frame rate, codec, audio tracks, and what it is (desktop screen recording, phone screen recording, talking head, voiceover only).
2. Transcribe all spoken audio with **word-level timestamps** (HyperFrames includes a transcribe command, or use Whisper). Save transcripts as files in the project.
3. Parse the script HTML and extract the narration as plain text, in order, with any scene markers.
4. Align the script to the transcripts: for each script line, report which clip and timestamp range contains it, and flag lines that are missing, repeated, or spoken more than once (multiple takes).
5. Run the privacy scan (7.4) and report findings.
6. **Report all of this, then stop for my review.**

### Phase 1: Edit plan (paper edit, no building)
Produce a **beat sheet** as a table I can read in one minute:

| # | Script line (verbatim) | Source clip and in/out timecodes | What the viewer sees (footage plus graphics) | Duration | Notes |
|---|---|---|---|---|---|

Also provide: a runtime total; a storyboard (one still frame per beat, mocked in HTML); the take you chose where there were multiple takes, and why; and the places where you want to speed up or trim dead time. **If the script has no section structure,** propose this default and justify any changes: about 0:00-0:20 the problem, 0:20-1:40 live demo of three items with different outcomes (one map button tap, the counter rising), 1:40-2:15 the proof (real metrics), 2:15-2:45 how it is built, what is next, and the tagline close. **Stop for my approval before building.**

### Phase 2: Assembly (rough cut)
Build the timeline from the approved beat sheet with footage and audio only: cuts, trims, and sync. No graphics yet. Preview and report the runtime. **Stop for my review.**

### Phase 3: Motion design
Add the background system, device framing, callouts, captions, counters, transitions, and the end card (sections 5 and 6). **Stop for my review of a preview render.**

### Phase 4: Audio
Clean the voice, set levels, and add music only if I supply a licensed track (section 9). **Stop for my review.**

### Phase 5: QA and export
Run the QA checklist (section 11), fix issues, render the final, and report the results. **Stop.**

### Phase 6: Handoff
Provide the deliverables in section 10 and the notes file. Do not upload anything anywhere.

---

## 5. Brand and motion language

### 5.1 Palette (use these exact values)
- Ink (headlines) `#1F2A5A`; muted ink (body) `#2F3B6B`; brand teal `#0F7A66`
- Sky gradient `linear-gradient(180deg, #8FD3F4 0%, #BFE9DB 55%, #DDF3D5 100%)`
- Hill greens, light to dark: `#CDEFC8`, `#8FD6A0`, `#4FA77F`, `#1F5C58`
- Cream card `rgba(255,253,248,0.94)`, shadow `0 2px 12px rgba(31,42,90,0.10)`
- Outcome colors: Repair `#0F7A66`, Donate `#1F2A5A`, Sell `#7CC4E8`, Recycle `#9ED99B`, Trash `#9AA8A0`
- White text only on brand teal or ink. Text sits on cream cards, not directly on the gradient.

### 5.2 Typography
- **Nunito** for captions, labels, and body. **Fraunces** (700 and 800, letter-spacing about -0.01em) only for hero phrases, big numbers, the outcome words, and the title and end cards.
- Minimum text size on a 1080p frame: 36 px. Captions about 40-44 px. Never leave a single word alone on a line. Keep text inside 5% safe margins.

### 5.3 Visual world
- **Background:** the sky gradient with the layered rolling hills at the bottom (the same shapes as the app: `viewBox 0 0 1280 180`, `preserveAspectRatio="xMidYMax slice"`), used behind letterboxed footage and on title and data cards. Hills never carry text.
- **Grain:** subtle and **static** (not animated), about 3-4% opacity, behind backgrounds only. Animated or heavy grain turns blocky after YouTube compression.
- **Footage frames:** phone recordings (portrait) sit centered in a rounded frame (radius 36 px) on the branded background, never stretched or cropped to fill the frame. Desktop recordings sit in a rounded card (radius 24 px) with a soft shadow, with the browser tab strip and bookmarks bar cropped out. On at most one hero shot, tilt a frame by about -1.2 degrees, like the photo frame in the app.
- **Brand motifs:** the 48 px counter circle (white fill, ring, number only) as the on-screen impact counter, the five outcome dots as a legend, and cream cards for callouts, data, and the end card.

### 5.4 Motion principles
- **Calm and organic.** Soft easing only (for example GSAP `power3.out` for entrances, `power2.inOut` for moves). **No bounce, elastic, glitch, whip pans, spins, lens flares, or stock transitions.**
- **Durations:** entrances 450-600 ms, exits 250-350 ms, stagger 60-90 ms. Hold key numbers and lines on screen for at least 1.2 seconds.
- **Transitions:** a soft cross-dissolve (about 300 ms) for most cuts. A hill-wave wipe (layers sliding up, about 700 ms) only between major sections, no more than three times in the whole video.
- **Camera moves on UI footage:** slow, eased punch-ins (1.15x to 1.4x) and gentle pans to show details such as the outcome word, the map button, or the counter. Never fast zooms. Add a soft highlight ring or dim-the-rest treatment around what I am pointing at.
- **Counters and charts:** count up with easing and settle. The counter circle pulses once (1.0 to 1.15 and back) when a number increases.
- **Parallax:** very subtle, no more than 8-16 px drift on the hills.
- Every motion must serve the story. If it does not help the viewer understand something, remove it.

---

## 6. Graphics system

- **Callouts:** cream cards with an ink headline (Nunito 800) and one muted line, with a small outcome dot where relevant, pointing at the UI with a thin line or an arrow, not covering what it explains.
- **Lower thirds and labels:** the same card style, bottom left, within safe margins.
- **Captions:** burned in, Nunito 700, ink text on a cream card (radius 16 px), maximum two lines and about 42 characters per line. They follow the **corrected transcript** (my words verbatim, fixed for typos). Each caption stays on screen at least 1 second and never overlaps an important part of the UI. Also export an `.srt`.
- **Proof section:** one clean data card showing the real metrics (steer-away rate, quality rate, median time, items tested) in Fraunces numerals with muted captions. Animate the numbers up. Include a short honest limitation line if the notes contain one.
- **Opening:** within the first 3 seconds, show the problem or the tagline, then the product. No long logo animation.
- **End card (about 3 seconds):** the logo mark and the word "Cyclefied," the tagline "Don't throw it yet.", `cycle-fied.vercel.app`, and the GitHub repo link, on the sky gradient and hills. It begins as my tagline clip finishes (section 8).

---

## 7. Footage handling

1. **Match actions.** Cut on movement (a tap, a scroll). Use J-cuts and L-cuts so my voice leads or trails the picture.
2. **Trim waiting.** Keep real loading time short and honest: trim dead air, and use a clearly marked 2x speed-up (a small "2x" label) only if the wait truly drags. Never fake or skip the analysis step so that it appears instant.
3. **Show three different outcomes** in the demo (for example donate, recycle, repair), at least one map button tap, and the counter increasing. Use real runs from my footage.
4. **Privacy scan (before use):** check every frame range you plan to use for browser tabs and bookmarks, notifications, other apps, the contents of any `.env` file, API keys or key-management pages, personal information, and identifiable people or license plates in photos. Crop, blur, or cut as needed, and list every fix you made in the notes.
5. **Orientation and size:** do not upscale low-resolution footage beyond about 1.4x. If a clip is too soft to punch in on, tell me.
6. **Color:** keep the app's colors true. Do not apply stylistic grading to screen recordings.

---

## 8. The ending swap (exact procedure)

1. In the transcripts, find my closing "thanks for watching" and the clip where I speak about the tagline. Report both with start and end timestamps and the exact words.
2. Cut the "thanks for watching" segment completely (picture and audio) at word boundaries, with a 30-60 ms audio crossfade at the edit points so there is no click.
3. Place the tagline clip in its place. Start it on a natural breath or sentence boundary. Do not cut off any word. Let the final word land, then hold about 0.4 seconds before the end card appears.
4. Check the continuity of my voice level, room tone, and pacing across the join. Match the levels.
5. Verify by listening: the video must contain no leftover trace of "thanks for watching," including captions and the SRT.
6. If the tagline clip is longer than needed, trim it only at sentence boundaries, and keep the total under 3:00.

---

## 9. Audio

- **Voice:** gentle cleanup only (noise reduction and a light de-ess if needed), consistent levels, and no change to my delivery. No voice effects, no AI voice, no filler-word removal beyond obvious flubs I would cut myself.
- **Loudness:** about -14 LUFS integrated, true peak no higher than -1 dBTP, 48 kHz.
- **Music:** none unless I supply a track I have the license for. If I do, keep it low enough that my voice leads (duck it by about 10-14 dB under speech), fade in and out, and record the license in the notes.
- **UI sounds:** optional, only if original or license-safe, soft, and synced to taps. Skip them if in doubt.

---

## 10. Deliverables and export settings

- `cyclefied-demo-v1.mp4`: 1920x1080, 30 fps, H.264 (High profile, CRF about 18, `yuv420p`), AAC 192 kbps, `faststart`. Under 3:00.
- `cyclefied-demo-v1.srt` (matches the burned-in captions).
- `cyclefied-thumbnail.png`: 1280x720, a still using the sky gradient, hills, the tagline, and the product.
- The editable project source in a `video/` folder, runnable with `npx hyperframes preview`.
- `VIDEO-NOTES.md`: the final cut list with source timecodes, privacy fixes, transcript corrections, music or SFX licenses (or "none"), fonts used and their licenses, the tools and versions, the render command, and the final runtime.
- **Name versions, never overwrite.** If I request changes, export `v2`, `v3`, and so on.

---

## 11. QA checklist (run before the final export and report each line)

- [ ] Runtime is under 3:00 (target 2:30-2:50)
- [ ] Every script line is present, in order, and word-accurate
- [ ] No "thanks for watching" anywhere in the audio, picture, captions, or SRT; the tagline clip plays before the end card
- [ ] Every number on screen matches `NOTES.md` or `eval/results.csv`
- [ ] Nothing sensitive is visible (tabs, notifications, keys, personal info, identifiable faces or plates)
- [ ] No black bars or stretched footage; phone clips are framed, desktop clips have no browser chrome
- [ ] Text stays inside safe margins, is at least 36 px, and has no orphaned words; captions are readable at phone size
- [ ] Colors and fonts match section 5; no bounce, glitch, or stock transitions
- [ ] No audio clipping, no clicks at edits, levels consistent, loudness about -14 LUFS
- [ ] Playback checked: full video, start to finish, at full resolution, on a laptop, plus a phone-sized preview
- [ ] The file plays in a browser; a 10-second test clip uploaded to YouTube (unlisted) looks clean, with no blocky gradients or grain

---

## 12. Repository hygiene

- The footage folder and all renders are large. **Add them to `.gitignore`** (or use Git LFS if I ask). Never commit raw footage, proxies, or rendered MP4s to the public repo.
- Commit only the editable project source, the notes, the SRT, and the thumbnail, on a branch named `demo-video`. Before any push, remind me to run `git status` and confirm `.env.local` is not listed.
- Do not touch the app code or any file in `app/`, `lib/`, `eval/`, `package.json`, or `package-lock.json`. The video project lives in its own `video/` folder with its own `package.json`.

---

## 13. How to report

After each phase, report in plain English: what you did, what you found, what you recommend, the current runtime, and exactly what I need to check. Keep it short, and use tables for timecodes.

## 14. Ask me before you

- choose between two takes of a script line when it changes the meaning or tone
- cut or rewrite any narration, or change the order of the script
- use any asset that is not mine or not on the allowed list in section 1
- switch the primary render engine, add a dependency, or change the export format
- go over 3:00, or drop a required element (the demo, the proof, the tagline close, the end card)
- continue after two failed attempts at the same problem (stop, explain what you tried, and propose another approach)
