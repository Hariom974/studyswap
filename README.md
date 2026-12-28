# StudySwap — Learn together. Teach each other.

Live study rooms + free skill swaps for students everywhere. Built solo by Hariom Kushwaha for **VentureForge: Winter Break Startup Challenge** (Everyday Life & Learning track).

## The problem
Students study alone and lose focus, and learning a new skill usually means paying for a tutor or course. Yet every student already knows something another student wants to learn.

## The product
- **Live study rooms** — 24 rooms (silent, speaking, group), Pomodoro focus timer, ambient rain/café sounds (WebAudio), session goals checklist, room chat
- **Skill-swap marketplace** — 60 sample members from 30 countries, teach/learn profiles, transparent matching score, search + skill/language/level filters, sorting, save, share
- **Swap booking** — date/time slot, message, booking saved to your profile
- **Stay motivated** — daily goal, XP, levels, streaks, badges, leaderboard, notifications, activity ticker
- **Play to learn** — quiz battle with instant feedback, flashcards
- Profile drawer with ratings/reviews, follow, settings (your teach/learn skills drive matching), JSON export, keyboard shortcuts (`/`, `?`, `Esc`)

## Honest demo note
Members, rooms and reviews are clearly labelled **sample data**. Your settings, bookings, saved people, XP and progress are real and persist in localStorage; presence/chat replies are simulated and labelled. Cross-tab updates use BroadcastChannel.

## Tech
React 19 + TypeScript + Vite. No backend needed to try it. Design references: 21st.dev bento hero patterns (search only, no code copied — e.g. https://21st.dev/@themeocean/components/bento-grid-product-hero-with-live-metric-cards), Linear/Airbnb/Product Hunt patterns, ivory/espresso/deep-green/gold tokens, serif display type.

## Run
`npm install && npm run dev` · Tests: `npm test` · Build: `npm run build` · Audit: `node scripts/audit-screenshots.mjs` (preview running)
