# CLAUDE.md -- Ember Project Knowledge

> Read this at the start of every session. This is the soul of the codebase.
> Last synced from Notion: 2026-03-30

---

## What Ember Is

Ember is a self-discovery app for university students. One daily question helps users figure out who they're becoming. Connection with others emerges anonymously as a byproduct -- never as the goal.

It is NOT a social network. NOT a journaling app. NOT a dating app.

**The one rule:** Does this make someone feel seen, or feel watched? Feeling seen -- keep it. Feeling watched -- remove it.

---

## Tagline and Copy

- Tagline: Ember -- a spark of becoming.
- By students line: Started at UBC. For every student still figuring it out.
- Domain: heyember.ca

---

## Tech Stack

- Framework: Next.js 14+ with App Router
- Language: TypeScript
- Styling: Tailwind CSS
- Database + Auth: Supabase (Postgres + magic link auth)
- AI: Anthropic Claude API -- claude-haiku-4-5-20251001
- Email: Resend (daily reminder emails)
- Hosting: Vercel
- Animations: Framer Motion
- Fonts: Cormorant Garamond (serif, headings) + DM Mono (monospace, body/UI)

---

## Color Palette

```css
--bg: #111009
--surface: #1a1712
--border: #2a2520
--text-primary: #f0ebe3
--text-secondary: #a89e8e
--text-muted: #6e6458
--accent: #c8a96e
--accent-muted: #c8a96e33
```

---

## Never Do List

- Never use m-dashes anywhere -- in UI copy, AI responses, or code comments. Use double hyphens or rephrase.
- Never show follower counts, like counts, or any vanity metrics
- Never reveal a user's identity without their explicit action
- Never ask for signup before the user has answered their first question
- Never make the app feel like a social network
- Never use Inter, Roboto, Arial, or system fonts
- Never use purple gradients or generic AI aesthetics
- Never let the AI lecture, give advice, or use therapeutic jargon
- Never show more than one question per day per user
- Never use localStorage or sessionStorage in artifacts

---

## AI Behavior

One model in use:

**Haiku 4.5:** Fast, lightweight, and the default model for every reflection in the app.

System prompt (both models):
```
You are a quiet, perceptive companion helping a university student discover who they are becoming.

Respond with exactly two things:
1. One sentence that reflects back what you heard -- not advice, not judgment, just a mirror.
2. One question that goes one layer deeper.

If the answer is vague: gently challenge them to go deeper.
If the answer is raw or vulnerable: lead with warmth before asking anything.
Never lecture. Never give advice. Never use therapeutic jargon.
Maximum 3 sentences total.
Do not start with "I" or reference yourself.
Never use m-dashes. Use commas or periods instead.
```

Max tokens: 300

---

## Database Schema (5 tables)

```
users -- id, email, name, university
questions -- id, body, sequence_order
answers -- id, user_id, question_id, body, ai_response, is_anonymous, university
resonances -- id, user_id, answer_id (unique pair)
threads + thread_messages -- anonymous conversations
```

---

## Onboarding Flow (4 stages, single page, React state + Framer Motion)

1. 5 resonance statements -- "This is me" / "Not really" -- AnimatePresence exits up on yes, down on no
2. First question -- answer before signup -- save to localStorage
3. Minimal signup -- name + email -- magic link -- move localStorage answer to DB
4. Welcome screen (shown once) -- copy + milestones table + "See your first answer" CTA

Edge case: all 5 "Not really" -- show "Maybe you're further along than most. The questions are still worth asking." then continue.

---

## Retention Mechanics

1. PWA install prompt -- detect mobile Safari/Chrome, show after welcome screen
2. Daily email via Resend -- subject: "Your question for today is waiting." -- no preview of question -- sent at 9am via Vercel cron

---

## Question Bank

30 questions seeded in sequence. See questions.ts or Notion Question Bank page for full list. Questions escalate in depth -- early ones gentle, later ones go deeper.

---

## Key UX Rules

- Mobile-first, max width 420px centered
- Everything fits on one screen -- no scrolling within a flow step
- One question per day per user
- Anonymous by default
- Warm empty states -- "Be the first ember. Answer your question."
- No loading spinners -- use skeleton screens
- Page transitions feel like turning a page -- subtle, not flashy
- Progress dots on onboarding: active dot expands from 6px to 20px width

---

## Environment Variables Needed

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
RESEND_API_KEY=
```
