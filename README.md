# PromptPulse ⚡

A sleek, trend-aware **AI Prompt Library** built for commercial launch on **GitHub** and the **Google Play Store**.

It works right out of the box in **Local Demo Mode** (no account or server required) and includes a ready-to-connect **Supabase** backend so you can manage live trending AIs and verify community submissions without pushing a new Play Store update every week.

---

## ✨ What's Inside

- **6 Organized AI Sections**:
  - **Chat**: Gemini, ChatGPT, Claude
  - **Coding**: Claude Code, Codex, Antigravity
  - **Video**: Kling, Agnes Video Generator, Veo
  - **Image**: Midjourney, Nano Banana, Flux
  - **Song**: Suno, Udio
  - **Studying**: NotebookLM, Perplexity, ChatGPT Study
- **Multiple Prompts per AI & Task**: Every prompt has a tier badge (`Quick`, `Detailed`, or `Pro`) so users can switch from a short one-liner to a full expert prompt.
- **Interactive Quick-Fill**: Prompts with placeholders like `[Topic]` or `[Language]` automatically turn into live input boxes before copying.
- **One-Tap Copy, Search, Filters & Favorites**: Filter by section, AI tool, task, tier, or trending status. Save favorites locally.
- **Community Submissions with Creator Credit**: Users can submit their own prompt (or suggest a brand-new trending AI) with their name & handle. Every submission goes to your **Pending Review Queue** — nothing goes public until you check and approve it.
- **Dynamic Trend Lifecycle (Admin Panel)**:
  - Open **More → Admin Panel** (secured with real **Supabase Auth** — no hardcoded PIN in code)
  - Approve, edit, or reject pending user submissions (published live with a verified credit badge!)
  - Add new trending AIs anytime (e.g. a brand-new video generator)
  - Shift status over time: `Trending` → `New` → `Active` → `Fading` → `Archived` (smoothly hides fading AIs without breaking saved prompts)
  - Export/import your entire catalog as a JSON backup

> **Security:**  
> There is **no hardcoded PIN or backdoor** anywhere in this repository. Admin actions are verified server-side using Supabase Auth and Row Level Security (`admin_users` table).

---

## 🚀 Beginner Guide: Running Locally

```bash
pnpm install
pnpm dev
```

To build the production website:

```bash
pnpm build
```

---

## ☁️ Going Live with Free Supabase (Real Users & Admin Sync)

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Open **SQL Editor → New Query**, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Copy `.env.example` to `.env` and fill in your **Project URL** and **Anon Key** (found under Project Settings → API).
4. In Supabase Dashboard → **Authentication → Users → Add user**, create your admin account (your email + a strong password). Copy your new user's **User UID**, then run this in **SQL Editor**:
   ```sql
   insert into public.admin_users (user_id) values ('PASTE-YOUR-USER-UID-HERE');
   ```
5. Rebuild (`pnpm build`) — PromptPulse automatically switches from **Local Demo Mode** to **Live Supabase Mode** and unlocks real email/password login in **More → Admin Panel**.

---

## 🐙 Uploading to GitHub

1. Create a free repository on [github.com](https://github.com) named `promptpulse`.
2. Push this project folder to GitHub (never commit `.env`).
3. You can host the live web app for free using **Vercel**, **Netlify**, or **GitHub Pages**.

---

## 📱 Publishing to Google Play Store (Android)

This project already includes `capacitor.config.json` so you can turn the exact same web app into a real Android `.aab` file for Google Play:

1. On a PC/Mac with Android Studio installed:
   ```bash
   pnpm install
   pnpm add @capacitor/core @capacitor/android
   pnpm add -D @capacitor/cli
   pnpm build
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
2. In Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle (AAB)**.
3. Upload the `.aab` file in your **Google Play Console** account (one-time \$25 Google developer fee).
4. Update prompts and trending AIs anytime from your Admin Panel — **no Play Store update needed** when Supabase is connected!
