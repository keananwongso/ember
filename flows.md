# planning/flows.md -- User Flows
# Last synced from Notion: 2026-03-30

---

## Onboarding Flow (single page, 4 stages, React state + Framer Motion)

```
Stage 1 -- Resonance (30s)
  5 statements, one at a time
  "This is me" --> exits up (y: -32, opacity: 0) --> next statement enters
  "Not really" --> exits down (y: 32, opacity: 0) --> next statement enters
  All 5 "not really" --> edge case screen --> continue anyway
  Progress dots: active dot expands 6px to 20px width

Stage 2 -- First Question (60s)
  Transition: "We see you. Here's your first question."
  Show question #1
  Textarea, placeholder: "Take your time. There's no right answer."
  Submit --> POST /api/ai-response --> show Claude response (fade in)
  Save answer + AI response to localStorage
  CTA: "Want to save this and keep going?"

Stage 3 -- Minimal Signup (30s)
  Heading: "No passwords. We'll send you a link."
  Fields: name + email
  Submit --> Supabase magic link
  Confirmation: "Check your email -- your link is waiting."
  After verification: move localStorage answer to DB --> redirect to Stage 4

Stage 4 -- Welcome Screen (shown once only)
  Full screen, not a modal
  Copy: 5 warm paragraphs (see CLAUDE.md)
  Milestones table: Day 1, Day 3, Day 7, Day 10, Day 14
  CTA: "See your first answer" --> /question
  Mark as seen in DB, never show again
```

---

## Daily Loop

```
Open app
  --> Show resonance count from yesterday ("X people felt your answer")
  --> CTA: "Your question is waiting" --> /question

/question
  --> If already answered today: show answer + AI response + resonance count
  --> If not answered: show question --> textarea --> submit
  --> On submit: POST /api/answers --> Claude response --> fade in
  --> Small text: "Your answer is shared anonymously with students at UBC."

/discover
  --> Anonymous answers from same university
  --> Tap to resonate (flame icon)
  --> If 3+ resonances with same user: subtle CTA to start anonymous thread

/threads
  --> List of active anonymous conversations
  --> /threads/[id]: simple chat, no names, no avatars
  --> "Reveal yourself" button -- only works if both sides reveal
```

---

## PWA Install Flow

```
After welcome screen dismissed
  --> Detect mobile Safari or Chrome
  --> Not yet installed
  --> Show tooltip: "Ember works best from your home screen."
  --> 3-step guide (Safari: Share > Add to Home Screen > Add)
  --> Store dismissed state in localStorage
```

---

## Daily Email Flow

```
9am daily via Vercel cron --> /api/email/daily
  --> Fetch users who have not answered today
  --> For each: send Resend email
    Subject: "Your question for today is waiting."
    Body: first name + one warm sentence + link
    If answered yesterday: "X people resonated with what you wrote."
    No preview of today's question
```
