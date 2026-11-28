Edited blueprint.md
Edited Icons.tsx
Created mapLinks.ts
Created FindPlaceButton.tsx
Created mapLinks.test.ts
Edited ResultCard.tsx
Edited ResultCard.tsx
Ran run lint, typecheck, tests, and build for Phase 5 · Exited with code 1
Edited mapLinks.test.ts
Ran re-run lint, typecheck, tests, and build for Phase 5

I marked Phase 4 complete in [blueprint.md](file:///Users/adhi/Documents/Hackathon%20Projects/Cycle-fied/blueprint.md) and built **Phase 5: "Find a place near me"**!

### What Changed
- **Safe search link builder:** Created [lib/mapLinks.ts](file:///Users/adhi/Documents/Hackathon%20Projects/Cycle-fied/lib/mapLinks.ts) with `getActionLink(recommendation, item, searchHint)`:
  - `donate` → Google Maps search for `"donation centers near me"`
  - `repair` → Google Maps search for `"{searchHint} near me"`
  - `recycle` → Google Maps search for `"recycling drop-off near me"`
  - `sell` → Google Web search for `"where to sell used {item}"`
  - `trash` → returns `null` (button hidden)
  - All inputs are sanitized and URL-encoded with `encodeURIComponent`.
- **Action button:** Created [components/FindPlaceButton.tsx](file:///Users/adhi/Documents/Hackathon%20Projects/Cycle-fied/components/FindPlaceButton.tsx) (with `MapPinIcon` in [components/Icons.tsx](file:///Users/adhi/Documents/Hackathon%20Projects/Cycle-fied/components/Icons.tsx) and `target="_blank" rel="noopener noreferrer"`) and wired it into [components/ResultCard.tsx](file:///Users/adhi/Documents/Hackathon%20Projects/Cycle-fied/components/ResultCard.tsx) as the primary button (while keeping **Try another item** primary when the outcome is `trash`).
- **Unit tests:** Added [mapLinks.test.ts](file:///Users/adhi/Documents/Hackathon%20Projects/Cycle-fied/lib/__tests__/mapLinks.test.ts) testing all 5 outcomes and hostile strings (quotes, `&`, `#`, `?`, `=`, emoji).

### Verified Automatically
- `npm run lint`, `npm run typecheck`, `npm test` (**35/35 tests passed**), and `npm run build` all passed.

---

### How to See It Work & Verify Quality Gate 5
1. Run `npm run dev -- -H 0.0.0.0` and open `http://localhost:3000` (or `http://192.168.100.119:3000` on your iPhone XS).
2. Scan an item that returns `recycle`, `donate`, `repair`, or `sell` (e.g. `06_Plastic bottle.png` or `04_Used jackets.png`), tap the **Find ...** button, and confirm it opens the right search in a new tab.
3. Scan a `trash` item (e.g. `08_Dirty food wrapper.png`) and confirm the **Find ...** button is hidden.

### Quality Gate 5 — Checklist
- [x] Unit tests cover all 5 outcomes and hostile strings ([mapLinks.test.ts](file:///Users/adhi/Documents/Hackathon%20Projects/Cycle-fied/lib/__tests__/mapLinks.test.ts))
- [x] Links never contain unencoded model text
- [ ] Each link opens the correct search on your phone
- [ ] Button is absent for `trash`

---

### Next Step
Once you've checked the button on your phone and confirm **Quality Gate 5** passes, let me know and we'll move to **Phase 6: Impact circle and recap**!