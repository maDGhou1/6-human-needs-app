# Setup Guide — 6 Human Needs Assessment App

## Prerequisites

1. **Install Node.js** — download from [nodejs.org](https://nodejs.org) (LTS version)
2. **A free Supabase account** — sign up at [supabase.com](https://supabase.com)
3. **A free Vercel account** — sign up at [vercel.com](https://vercel.com) (for hosting)

---

## Step 1 — Install dependencies

Open a terminal in this folder and run:

```bash
npm install
```

---

## Step 2 — Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Name it anything (e.g. `6-human-needs`)
3. Once created, go to **SQL Editor** → **New query**
4. Paste the contents of `supabase-schema.sql` and click **Run**
5. Go to **Settings → API** and copy:
   - `Project URL`
   - `anon / public` key
   - `service_role` key (keep this secret!)

---

## Step 3 — Configure environment variables

Copy the example file and fill it in:

```bash
copy .env.local.example .env.local
```

Open `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_PASSWORD=choose-a-password
```

---

## Step 4 — Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

- **Form**: visit `/` → enter your name → start the assessment
- **Admin**: visit `/admin` → enter your admin password

---

## Step 5 — Deploy to Vercel

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo
3. In the Vercel dashboard, go to **Settings → Environment Variables** and add the same 4 variables from your `.env.local`
4. Deploy — Vercel gives you a URL like `your-app.vercel.app`

**Share the link**: send `https://your-app.vercel.app` to participants.
Each person who opens it clicks "Start Assessment" and gets their own unique URL.

---

## How it works

| Page | URL |
|------|-----|
| Landing (start) | `your-app.vercel.app/` |
| Unique form | `your-app.vercel.app/form/AbCd1234` |
| Results | `your-app.vercel.app/results/AbCd1234` |
| Admin dashboard | `your-app.vercel.app/admin` |

- Questions are **shuffled** into a random order unique to each form instance
- Categories are **never shown** to the respondent
- Each person has a **fixed points budget** (252) — raising one answer requires lowering another
- The admin dashboard shows every submission with scores per category and the top need

---

## Customising questions

Edit `lib/questions.ts` to add, remove, or reword statements.
Each question needs: `id` (unique integer), `text`, `category`.
If you change the number of questions, the budget (`BUDGET` in `types/index.ts`) updates automatically.
