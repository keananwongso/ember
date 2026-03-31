# memory.md -- Ember Long-Term Memory
# This file tracks bugs fixed, patterns that worked, and things that broke.
# CLAUDE.md tells Codex who the product is. This tells it what the product has been through.
# Update at the end of every build session.

---

## Patterns That Worked

(Add as discovered)

---

## Bugs Fixed

(Add with date and fix description)

---

## Things That Broke

(Add with date, what broke, and what caused it)

---

## Gotchas

- Notion update_content tool requires exact string matching -- fetch the page first before any update
- Framer Motion AnimatePresence needs mode="wait" or exit and enter animations overlap
- Supabase magic link auth on mobile Safari sometimes requires a second tap -- known issue, not a bug in our code
- m-dashes in AI responses: must be specified in system prompt explicitly ("Never use m-dashes") -- not enough to just say "use simple punctuation"
- localStorage is not available in Claude artifacts -- use React state instead
- Next.js App Router: API routes go in /app/api/[route]/route.ts not /pages/api/

---

## Session Log

| Date | What was built | What's next |
|------|---------------|-------------|
| 2026-03-30 | Project started. Codex built initial scaffold from v1 + v2 prompts. 6 repo files created. CLAUDE.md written. | Set up Supabase schema, seed questions, test locally on mobile |
