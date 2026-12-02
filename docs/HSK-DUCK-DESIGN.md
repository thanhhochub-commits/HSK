# HSK Duck design standard V7.11

## Reference study
- https://github.com/storytold/craft-anything — README workflow: inspect, build, compare, then mark ready. Adopt the procedure, not its Rust engine.
- https://github.com/meta/astryx — README foundations, reusable components, CSS custom-property themes, documented patterns and accessibility. Adopt the ideas in plain CSS; do not introduce React 19 or replace the learning engine.
- https://github.com/Seokwoooo/lucian-ai-chat-exporter — README interaction feedback, progress, result states and verification. Adopt clear immediate feedback, short restrained transitions, and reduced-motion support, not extension code.

## Design contract
Wine #7b1732, cream #fffdf9, warm border #e4d4bd, ink #49252d, muted #634b43. Preserve the duck logo, illustrations, sidebar navigation, and answer correctness semantics. Completed daily tasks use wine, not green.
UI: Be Vietnam Pro. Hanzi: Noto Sans SC. Pinyin: Noto Sans (full tone-mark test), fallback Be Vietnam Pro. Page/section/card/body/control/caption = 32/20/16/14/13/12 px; mobile page/section = 26/18 px. Hero, learning Hanzi, timers and numerical KPIs intentionally use separate roles.
Spacing: 4, 8, 12, 16, 20, 24, 32px. Control/card radii 10/18px. Use semantic roles, not arbitrary route-specific values.
Motion: 140–200ms for ordinary feedback; preserve the flashcard engine. Respect reduced-motion.

## Release gates
Build and verify static assets. Run layout/navigation, contrast and typography audits. Typography includes 390/768/1366 px, captures eight key routes, tests computed roles and actual platform fonts. Inspect screenshots for visual problems; unresolved cases must not be described as passing. External service availability, font network failures and Cloudflare deployment are independent of local CI. Do not modify billing, user data, exams or lesson content in design-only changes.
