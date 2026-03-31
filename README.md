# Ember

Ember is a self-discovery app for university students. The core loop is one daily question, one AI reflection, and an anonymous feed where resonance is the only social mechanic.

Built with Next.js App Router, TypeScript, Tailwind CSS, Supabase, Anthropic, Resend, and Vercel.

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase auth + Postgres
- Anthropic Claude API
- Resend
- Framer Motion

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local env file at `.env.local`.

`.env.local` is already ignored by git in [`.gitignore`](/Users/keananwongso/Documents/Personal/Projects/Ember/.gitignore).

Minimum required variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
```

Additional variables used by the current email + cron flow:

```env
RESEND_API_KEY=
RESEND_FROM_EMAIL=
CRON_SECRET=
NEXT_PUBLIC_APP_URL=
```

3. Create a Supabase project and run the schema in [supabase/schema.sql](/Users/keananwongso/Documents/Personal/Projects/Ember/supabase/schema.sql).

This file creates:

- `users`
- `questions`
- `answers`
- `resonances`
- `threads`
- `thread_messages`

It also:

- enables RLS
- creates policies
- creates the auth trigger that syncs `auth.users` into `public.users`
- seeds the current question bank

4. Start the dev server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run typecheck
```

## Current Product Areas

- `/` onboarding flow with resonance statements, first question, magic link signup, and welcome screen
- `/home` daily return dashboard
- `/question` one-question-per-day flow
- `/discover` anonymous feed with resonance
- `/threads` anonymous conversations
- `/api/email/daily` Resend-powered reminder route for Vercel cron
- PWA manifest and install prompt support

## Notes

- If Supabase env vars are missing, the app falls back to configuration cards instead of live auth/data flows.
- If `ANTHROPIC_API_KEY` is missing, the app uses a local fallback reflection.
- Vercel cron is configured in [vercel.json](/Users/keananwongso/Documents/Personal/Projects/Ember/vercel.json).
- The current cron schedule is `0 16 * * *`, which is 9:00 AM Vancouver time during daylight saving time.

## Deployment

Recommended deployment target: Vercel.

Before deploying:

1. Add all required env vars in Vercel.
2. Run the Supabase schema in production.
3. Verify your Resend sender domain if you plan to use daily emails.
4. Confirm the cron secret is set before enabling the reminder route.
