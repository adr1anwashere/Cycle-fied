**98 Performance / 100 Accessibility / 96 Best Practices / 100 SEO**—and the layout looks super clean!

I've marked **Phase 8** complete in [blueprint.md](file:///Users/adhi/Documents/Hackathon%20Projects/Cycle-fied/blueprint.md). Now let's move into **Phase 9: Production deployment**.

---

### Step 1: Add Environment Variables in Vercel (Before Pushing)
1. Open your **`cycle-fied`** project in Vercel → **Settings → Environment Variables**.
2. Add these two variables (for **Production** and **Preview**):
   - `GEMINI_API_KEY` = *(paste your Google AI Studio key)*
   - `SERVICE_PAUSED` = `false`
3. Click **Save**.

### Step 2: Commit, Tag, and Push to GitHub (Triggers Vercel Deploy)
Run these commands in `/Users/adhi/Documents/Hackathon Projects/Cycle-fied`:

```zsh
git status
git add -A
git diff --staged | grep -i "AIza" || echo "No key-like string found"
git commit -m "Complete Phases 4-8: result card, map links, impact recap, hardening, and polish"
git tag phase-8-complete
git push origin main --tags
```

Vercel will automatically build and deploy `https://cycle-fied.vercel.app` when `main` is pushed.

---

### Step 3: Verify Production (Quality Gate 9)
Once Vercel shows **Ready**:
1. Turn **off Wi-Fi** on your iPhone XS so you're on **mobile data**, and open `https://cycle-fied.vercel.app`.
2. Scan 1–2 items end to end (and tap a **Find ...** link + the counter circle).
3. Test the **kill switch**: in Vercel → **Settings → Environment Variables**, change `SERVICE_PAUSED` to `true` and redeploy (or wait for the next step—tell me when you've tested it and switched it back to `false`).

Let me know once you've pushed and tested `https://cycle-fied.vercel.app` on mobile data!