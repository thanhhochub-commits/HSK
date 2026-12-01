# HSK Panda V46 — Learning OS

## Product goal
A commercially credible Vietnamese-language platform for self-study of Mandarin Chinese.
The first desktop/mobile viewport must answer **"What should I learn next?"**, not advertise
the website back to a returning learner.

## Evidence and references
The product/interaction hierarchy takes inspiration from publicly documented patterns:
- **Brilliant**: emphasize "continue learning" rather than oversized decorative banners.
- **HelloChinese / Duolingo**: organized lesson progression with a clear current step.
- **WaniKani**: surface due SRS reviews as a real, actionable metric.
- **Khan Academy**: distinguish completion and recall progress; avoid inflated mastery claims.
- **SuperChinese**: connect tutoring to the current learning context.

These are principles, not imported artwork or copied page implementations. Original components
are authored for HSK Panda. Project reference repository roles remain:
1. `google-labs-code/stitch-skills`: UI specs and design-system workflows.
2. `leonxlnx/taste-skill`: visual standards and browser-based feedback.
3. `pbakaus/impeccable`: critique, accessibility, responsive quality gates.
4. `meta/astryx`: reusable component and accessibility concepts.
5. `shadcn-ui/ui`, `tabler/tabler`: interface primitives and dashboards.
6. `storytold/craft-anything`: study/build/check/ready comparison.
7. `Seokwoooo/lucian-ai-chat-exporter`: optional subtle-motion references.

Note: these are studied references. No React/Astryx/Stitch runtime has been installed in this vanilla JS website.

## Global design rules
- Canvas `#f6f8f5`; cards `#fff`; ink `#1b342b`; secondary text `#536d60`.
- Primary jade `#12694f`; hover `#0c4d3d`; subtle active `#e6f2e9`.
- Warm accent `#f7eddd`/gold `#9d6e3e` only when category/priority requires it.
- Be Vietnam Pro for interface; Noto Sans SC for Chinese examples.
- Four-/eight-point spacing scale; buttons >= 40px except small desktop controls.
- Rectangular layout with modest 10–20px radii, restrained shadows, no purple-blue/fluorescent gradients.
- Icons all use a 24x24 stroke SVG system, avoiding emoji labels in main navigation.
- Explicit text labels on forms, visible focus rings and keyboard-controlled actions.
- Respect `prefers-reduced-motion` and mobile safe-area insets.

## Information architecture
1. **Trang chủ / Study-first:** real next incomplete lesson, due SRS card, actual HSK lesson progress,
   learned vocabulary counts, a daily task list and quick skill tools. No fabricated leaderboard.
2. **Lộ trình / Journey:** nine HSK levels, actual lesson titles/topics, contextual completion status,
   navigation to the original lesson, accurate word/dialogue counts.
3. **Bài học / Learning screen:** Chinese dialog, grammar, vocabulary, quiz and a contextual link to Panda AI.
4. **Panda AI Tutor:** dictionary and quiz always available; optional inference runs on the user's device.
   Lesson context only appears when arriving from an actual lesson. AI output is labelled as uncertain.
5. **Other routes:** vocabulary, flashcards, listening, pronunciation, writing, grammar, exams, games,
   leaderboard, progress, account, premium, checkout and settings share one surface/type/control system.

## Integrity invariants
- Do not alter `hsk-panda-v1` localStorage schema or student progress during visual releases.
- SRS still uses timestamp `state.reviews[id].next`. Due means `next <= Date.now()`.
- Lesson completion is `state.courseDone`, not raw vocab counts.
- No fictitious study statistics, progress, certifications or simulated AI intelligence.
- Keep Web Speech limitations and payOS real-payment disclosure.
- Core Flashcard swipe engine remains v39 and must never introduce blur/3D distortions.
- Tutor never downloads an AI model automatically and never asks learners for API keys.
- Data and payment config files are unchanged by a design-only release.

## Acceptance criteria
GitHub Actions runs `tools/learning-os-qa-v46.cjs` using headless Chromium, with screenshot artifacts,
at desktop (1440/1024), tablet (768), phones (390/320) for all primary routes.
Require no horizontal overflow, no page exceptions, complete sidebar, image assets available,
functional next-lesson navigation, actual lesson-to-AI handoff, working HSK lookup,
unique multiple-choice answers and visible active/focus state.

User-supplied new GitHub repositories are appended here with an evaluated role, never silently
discarded. No CI pass alone proves real payment operation, platform security or model accuracy.
