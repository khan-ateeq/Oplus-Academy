# O+ Academy — AI-Powered Digital Skills Learning Platform

Search any topic → get a full learning dashboard: curated videos, reading, visual "learning creatives", a Beginner/Medium/Advanced path where every module follows the fixed 6-part structure (Objective → Concept → Example → Practice Task → Quiz → Reflection), a context-aware AI tutor, live skill scores across 9 categories, gap analysis vs. target roles, learning history, a 6-type notifications engine, and a manager view.

## Stack
Vite + React 18 + Tailwind CSS 3 + framer-motion + lucide-react. No backend required — state persists in localStorage.

## Run locally
```bash
npm install
npm run dev
```

## Deploy to Render
1. Push this folder to a GitHub repo.
2. On Render: **New → Static Site** → connect the repo.
3. Build command: `npm install && npm run build` · Publish directory: `dist`
4. (Or just keep `render.yaml` in the repo and use **New → Blueprint**.)

## Where things live (all in `src/App.jsx`, sectioned by banner comments)
1. Skill taxonomy, target profiles, demo team
2. Helpers + localStorage persistence
3. Seed content — 6 topics × 3 levels, full 6-part modules with quizzes
4. Dynamic module generator (no dead ends for unseeded searches)
5. Scoring engine, gap analysis, AI-tutor engine, notification triggers
6–10. UI primitives, quiz, module view, all page views, chat panel
11. App root: routing, state, orchestration

## Upgrading the tutor to a real LLM
`tutorAnswer()` in section 5 is the single swap point — replace its body with a call to your backend (Claude via Anthropic API), keeping the `{ text, deeper[] }` return shape and the two product rules: never vague, always end with "Go deeper" suggestions.
