# PromptPulse ⚡

A sleek, trend-aware **AI Prompt Library** hosted directly on **GitHub Pages** with official Android APK downloads on **GitHub Releases** — powered by **Supabase** for live trending AIs, community prompt submissions, and verified creator credits.

## 🌐 Official Links (GitHub-Hosted)

- **Live Web App:** https://dikshantmishra12345-commits.github.io/promptpulse/
- **Android Install Site:** https://dikshantmishra12345-commits.github.io/promptpulse/download/
- **GitHub Releases (APK):** https://github.com/dikshantmishra12345-commits/promptpulse/releases/latest
- **Source Code:** https://github.com/dikshantmishra12345-commits/promptpulse

---

## ✨ Features

- **6 Organized AI Sections:**
  - **Chat:** Gemini, ChatGPT, Claude
  - **Coding:** Claude Code, Codex, Antigravity
  - **Video:** Kling, Agnes Video Generator, Veo
  - **Image:** Midjourney, Nano Banana, Flux
  - **Song:** Suno, Udio
  - **Studying:** NotebookLM, Perplexity, ChatGPT Study
- **Multiple Prompts per AI & Task:** `Quick`, `Detailed`, and `Pro` prompt tiers for every workflow.
- **Smart Quick-Fill Variables:** Blanks like `[Topic]` turn into live input boxes before you copy.
- **One-Tap Copy, Search, Filters & Favorites:** Filter by section, AI tool, task, tier, or trending status.
- **Community Submissions with Creator Credit:** Users submit prompts (or suggest new trending AIs) into your **Pending Review Queue** — nothing goes live until you verify and approve it with credit.
- **Dynamic Trend Lifecycle (Admin Panel):**
  - Secured server-side with **Supabase Auth** (email + password, `admin_users` table with Row Level Security) — **no hardcoded PIN or backdoor**.
  - Add new trending AIs anytime and shift status over time: `Trending` → `New` → `Active` → `Fading` → `Archived`.
  - One-tap **"Upload Starter Catalog to Supabase"** + JSON Export/Import backup.
- **Native Android App (`PromptPulse-v1.0.1.apk`):**
  - Lightweight signed APK (`v2` & `v3` verified) with dark theme, hardware back-button support, auto-updates from GitHub Pages, and bundled offline fallback.

---

## 🛠️ Development & Self-Hosting

```bash
pnpm install
pnpm dev      # Run locally
pnpm build    # Type-check & build dist/
```

### Connecting Supabase (Optional)

1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in **SQL Editor → New Query**.
3. Create your admin user under **Authentication → Users**, then add its UID to `public.admin_users`:
   ```sql
   insert into public.admin_users (user_id) values ('YOUR-USER-UID');
   ```
4. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. *(Never commit `.env` or your `service_role` key!)*

### Building the Android APK

The clean native wrapper source lives in [`android-native/`](./android-native). Running `bash android-native/build-apk.sh` compiles, 4-byte aligns, and signs the APK using your local keystore (stored outside Git at `~/.promptpulse-signing/`).

---

## 📄 License

**All Rights Reserved** — © 2026 `dikshantmishra12345-commits` (PromptPulse).  
Public to view on GitHub only. Copying, modifying, redistributing, or commercial use is not permitted without written permission. See [`LICENSE`](./LICENSE) for full details.
