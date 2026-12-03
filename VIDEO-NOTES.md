# Cyclefied Demo Video — Production & Handoff Notes

## Final Deliverables
- **Final video:** `cyclefied-demo-v1.mp4` (`49.5 MB`, gitignored — keep locally for upload)
  - **Runtime:** `2:53.8` (`173.80 s`, `5,214` frames — under `3:00` limit)
  - **Video:** `1920×1080` (`16:9`), `30 fps`, H.264 High (`libx264`), `yuv420p`, `bt709` progressive, `faststart` (`moov` before `mdat`)
  - **Audio:** AAC-LC, `48 kHz` stereo, `~192 kbps` (`188.8 kbps`), **`-14.23 LUFS`** integrated, **`-0.96 dBTP`** true peak
- **Subtitles:** `cyclefied-demo-v1.srt` (`44` cues, matches burned-in captions, zero trace of `"thanks for watching"`)
- **Thumbnail:** `cyclefied-thumbnail.png` (`1280×720`, Cyclefied sky gradient, rolling hills, Fraunces tagline, and Donate card preview)
- **Editable source:** `video/` (`index.html`, `thumbnail.html`, `captions-data.js`, `fonts.css`, `fonts/`, `assets/`) — runnable anytime via `cd video && npx hyperframes preview`

---

## Final Cut List (Source Timecodes → Final Timeline)

| Beat | Final Timeline | Source Clip | Source Timecode | Visual Layout & Notes |
| --- | --- | --- | --- | --- |
| **1. Opening Hook** | `0:00.00 – 0:23.24` | `Demo video/2026-12-04 03-15-09.mov` | `0:00.00 – 0:23.24` | Large centered speaker (`1180×664`), sky gradient + rolling hills, `"Don't throw it yet."` hook badge, 3 staggered item chips (`Old jacket`, `Chipped mug`, `Tangled cable`) |
| **2. Product Intro** | `0:23.24 – 0:45.60` | `2026-12-04 03-15-09.mov` | `0:23.24 – 0:45.60` | Speaker glides to left card (`650×366`); Cyclefied Home phone enters right at `-1.2°` tilt |
| **3. Demo 1 — Donate** | `0:45.60 – 1:12.30` | `2026-12-04 03-15-09.mov` | `0:45.60 – 1:12.30` | Hill-wave wipe #1 (`0:45.25`); green descent (`#8FD6A0` → `#4FA77F`); real jacket photo + honest shimmer (`0:52.5–0:55.2`) → Donate result, `1.05×` button highlight (`1:03.4–1:08.2`), `Kept out of trash` counter `0 → 1` (`1:09.5`) |
| **4. Demo 2 — Recycle (Hazard)** | `1:12.30 – 1:31.00` | `2026-12-04 03-15-09.mov` | `1:12.30 – 1:31.00` | Real AA batteries photo → Recycle (hazard safe) card, `1.05×` drop-off button highlight (`1:27.8–1:30.4`), counter `1 → 2` (`1:28.2`) |
| **5. Demo 3 — Trash & Your Impact** | `1:31.00 – 1:52.70` | `2026-12-04 03-15-09.mov` | `1:31.00 – 1:52.70` | Real chipped mug photo → honest Trash card (no map button, counter stays `2`); transitions at `1:45.5` into `Your impact` (`#1F5C58` forest backdrop + animated SVG donut sweep) |
| **6. Phase 10 Proof** | `1:52.70 – 2:22.00` | `2026-12-04 03-15-09.mov` | `1:52.70 – 2:22.00` | Hill-wave wipe #2 (`1:52.35`); speaker moves to bottom-left PIP (`340×191`); hero Phase 10 proof card animates real metrics synced to voice (`89%`, `87%`, `1.92 s`, `93%`, `5 / 5`) + honest limitation note |
| **7. Architecture & What's Next** | `2:22.00 – 2:47.90` | `2026-12-04 03-15-09.mov` | `2:22.00 – 2:47.90` | Speaker moves to left card (`580×326`); `$0` free-tier architecture + What's Next card on right. **Hard cut at `2:47.90`** inside silence after `"landfills."` — completely removes `"Thanks for watching, this has been Cyclefied, peace!"` (`2:48.20–2:51.60`) |
| **8. Tagline Close (Ending Swap)** | `2:47.90 – 2:50.80` | `Demo video/2026-12-04 03-23-26.mov` | `0:02.00 – 0:04.90` | Large centered speaker (`1180×664`), `40 ms` audio fade-in/out; speaks `"Don't throw it yet."` (`0:02.21–0:04.48`) + `0.42 s` clean hold |
| **9. Branded End Card** | `2:50.80 – 2:53.80` | Generated in HyperFrames | — | Hill-wave wipe #3 (`2:50.45`); Cyclefied wordmark, `"Don't throw it yet."`, `cycle-fied.vercel.app`, `github.com/adr1anwashere/Cycle-fied` |

---

## Privacy & Safety Scan
- Contact sheets extracted from both raw OBS clips (`Demo video/2026-12-04 03-15-09.mov` and `2026-12-04 03-23-26.mov`) and visually inspected before editing.
- **Findings:** None. Zero browser tabs, notifications, API keys, personal info, or bystanders visible.
- **Fixes applied:** None needed.
- Raw footage in `Demo video/` was never modified.

---

## Transcript & Caption Corrections
- Base word-level transcription generated via `hyperframes transcribe` (Whisper `small.en`).
- Corrected ASR mishearings against the official script (`SUBMISSION.md` §4 / `teleprompter.html`):
  - Brand & technical terms: `Cyclefied`, `Gemini`, `Zod`, `1024-pixel`, `Your impact`, `magic-byte`
  - Exact Phase 10 metrics: `89%` (`24 of 27`), `87%` (`26 of 30`), `1.92 seconds`, `93%` (`28 of 30`), `5 out of 5`
  - Ending swap: removed `"Thanks for watching, this has been Cyclefied, peace!"` and appended `"Don't throw it yet."` (`02:48.05 – 02:50.55`).
- All 44 cues are stored in one source of truth (`video/captions-data.js`) and exported to `cyclefied-demo-v1.srt`.

---

## Asset & License Inventory
- **Footage:** Founder-recorded OBS Studio clips in `Demo video/` (read-only, gitignored).
- **App Photos:** Existing project evaluation images copied from `eval/images/` (`04_Used jackets.png`, `01_Battery.png`, `07_Chipped mug.png`).
- **Fonts (bundled locally in `video/fonts/`):**
  - **Fraunces** (`700`, `800`) — SIL Open Font License 1.1 (OFL)
  - **Nunito** (`400`, `600`, `700`, `800`) — SIL Open Font License 1.1 (OFL)
- **Music / SFX:** None (clean voice-only mix; zero third-party audio used).
- **Motion Library:** GSAP `3.15.0` (`video/assets/gsap.min.js`).

---

## Tools, Versions & Reproducible Commands

- **HyperFrames:** `0.10.10`
- **GSAP:** `3.15.0`
- **FFmpeg / FFprobe:** `9.1` (Homebrew)
- **Transcription:** Whisper `small.en` via `hyperframes transcribe`

### 1. Audio Cleanup & 1080p Lossless-Video Working Copies (gitignored `video/proxies/`)
```bash
# Main clip (Pass 2 loudnorm -> -14.24 LUFS, -0.95 dBTP)
ffmpeg -hide_banner -y -i "Demo video/2026-12-04 03-15-09.mov" -c:v copy \
  -af "highpass=f=80,afftdn=nf=-55:nr=8,loudnorm=I=-14:TP=-1:LRA=11:measured_I=-39.02:measured_TP=-17.61:measured_LRA=4.90:measured_thresh=-49.27:offset=0.78:linear=true" \
  -ar 48000 -ac 2 -c:a aac -b:a 256k -movflags +faststart "video/proxies/main-1080p-clean.mp4"

# Tagline clip (Pass 2 loudnorm -> -14.46 LUFS, -0.99 dBTP)
ffmpeg -hide_banner -y -i "Demo video/2026-12-04 03-23-26.mov" -c:v copy \
  -af "highpass=f=80,afftdn=nf=-55:nr=8,loudnorm=I=-14:TP=-1:LRA=11:measured_I=-35.38:measured_TP=-19.22:measured_LRA=1.10:measured_thresh=-47.85:offset=0.23:linear=true" \
  -ar 48000 -ac 2 -c:a aac -b:a 256k -movflags +faststart "video/proxies/tagline-1080p-clean.mp4"
```

### 2. Final Video Render (`1920×1080 @ 30 fps`)
```bash
cd video && npx -y hyperframes@0.10.10 render -f 30 -q delivery -o "../cyclefied-demo-v1.mp4"
```

### 3. Thumbnail Render (`1280×720`)
```bash
cd video && npx -y hyperframes@0.10.10 render -c thumbnail.html --format png-sequence -f 1 -o ./audit/thumb \
  && cp ./audit/thumb/frame_000001.png "../cyclefied-thumbnail.png"
```
