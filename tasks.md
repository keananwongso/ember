# tasks.md -- Ember Build Checklist
# Update this file at the start and end of every Codex session.
# Last updated: 2026-03-30

---

## Status Key
- [ ] Not started
- [~] In progress
- [x] Done

---

## Phase 1 -- Foundation

- [~] Supabase project created
- [ ] Schema deployed (6 tables with RLS)
- [ ] Environment variables set in .env.local
- [ ] Question bank seeded (30 questions)
- [ ] Magic link auth working
- [ ] PWA manifest + apple meta tags added

---

## Phase 2 -- Onboarding (most critical)

- [ ] Stage 1: resonance statements with Framer Motion animations
- [ ] Stage 2: first question + Claude AI response
- [ ] Stage 3: minimal signup (name + email + magic link)
- [ ] Stage 4: welcome screen (shown once, milestones table, CTA)
- [ ] localStorage answer saved pre-signup
- [ ] localStorage answer moved to DB post-verification
- [ ] Edge case: all 5 "not really" handled

---

## Phase 3 -- Core Daily Loop

- [ ] /question page (fetch today's unanswered question)
- [ ] Answer submission + Claude response
- [ ] /home dashboard (resonance count + daily CTA)
- [ ] /discover feed (anonymous answers + resonance toggle)

---

## Phase 4 -- Retention

- [ ] PWA install prompt component (Safari + Chrome)
- [ ] Resend integration
- [ ] Daily email route (/api/email/daily)
- [ ] Vercel cron job (9am daily)

---

## Phase 5 -- Connection

- [ ] Anonymous threads list (/threads)
- [ ] Single thread view (/threads/[id])
- [ ] "Reveal yourself" mechanic (mutual only)

---

## Phase 6 -- Ship

- [ ] Domain: heyember.ca registered
- [ ] Vercel deployment
- [ ] Custom domain connected
- [ ] Test on real mobile device (Safari + Chrome)
- [ ] Seed with 10 real users before public launch

---

## Known Issues / Bugs

(Add as discovered during build)

---

## Next Session Starting Point

(Update this before closing each session -- what to tackle next)
