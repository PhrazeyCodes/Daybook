# Daybook — Morning & Night Journal

A journaling web app for bettering your days: morning intentions, night reflections, mood tracking, streaks, Year-in-Pixels, and insights that show what actually improves your life.

## Features

- **Morning journal**: 3 gratitudes, daily intention, top-3 priorities, mood — done in 2 minutes
- **Night journal**: wins, lessons, "let it go" release, day rating (1–5), activity tags, mood
- **Rotating prompts** each day for both flows
- **Streak tracking** to build the habit
- **Year in Pixels**: your whole year as a color-coded grid
- **Tag correlations**: which activities raise or lower your day ratings
- **Morning→night mood lift** stat
- **Local-first**: everything stays in your browser (localStorage). No account, no server.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

Option A — CLI:

```bash
npm i -g vercel
vercel
```

Option B — GitHub:

1. Push this folder to a GitHub repo
2. Go to vercel.com → New Project → import the repo
3. Vercel auto-detects Next.js; click Deploy

No environment variables needed.

## Roadmap ideas (from research on Rosebud, Stoic, Daylio, Reflection)

- AI follow-up prompts + weekly pattern summaries (Claude API)
- Accounts + synced storage (Vercel Postgres / Supabase)
- Reminder notifications (morning + night)
- Weekly/Monthly auto-generated reviews
- PIN lock + encryption
- Voice journaling
