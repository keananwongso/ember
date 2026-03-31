# planning/screens.md -- Screen Inventory
# Last synced from Notion: 2026-03-30

---

## Screen List

| Route | Name | Auth Required | Notes |
|-------|------|---------------|-------|
| / | Onboarding | No | 4 stages, single page |
| /auth | Magic link landing | No | Verifies link, redirects |
| /home | Home dashboard | Yes | Resonance count + daily CTA |
| /question | Daily question | Yes | Answer + AI response |
| /discover | Anonymous feed | Yes | Resonance mechanic |
| /threads | Thread list | Yes | Anonymous conversations |
| /threads/[id] | Single thread | Yes | Chat UI, no names |

---

## Onboarding Screen

- Top bar: "ember" wordmark (left) + "1/5" counter (right)
- Center: single statement, Cormorant Garamond, large, centered, max 3 lines
- Bottom: "Not really" + "This is me" buttons (grid 1fr 1fr)
- Below buttons: progress dots (active = 20px wide, inactive = 6px)
- Everything fits on one mobile screen -- no scrolling

## Home Screen

- Greeting: "Good [morning/evening], [name]."
- Resonance card: "[n] people felt your answer." (if answered yesterday)
- CTA card: "Your question is waiting." --> /question
- 3 teaser cards from /discover below

## Question Screen

- Question text in large serif
- Textarea, warm placeholder
- Submit button
- After submit: AI response fades in below
- Small muted text: "Shared anonymously with UBC students."

## Discover Screen

- Anonymous answer cards
- Each card: question (small, muted) + answer (main text) + resonance button
- Resonance button: flame icon + count
- Infinite scroll or simple pagination

## Thread Screen

- Simple chat bubbles, no avatars, no names
- "Reveal yourself" button at bottom
- Only shows real name if both sides have revealed
