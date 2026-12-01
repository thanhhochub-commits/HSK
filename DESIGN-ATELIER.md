# HSK Panda · Atelier Design System (V44)

## Product and direction

A commercial-ready, calm Chinese-learning application for Vietnamese learners.
Visual atmosphere: warm paper, quiet jade accents, legible ink, small amounts of aged-gold warmth.
No neon gradients, fake activity statistics, placeholder leaderboards, distracting 3D motion,
or emoji-as-primary navigation. This guide is the source of truth for the HSK Panda UI.

## Palette

| Role | Token | Hex | Use |
|---|---|---|---|
| Canvas | `--atelier-bg` | `#f5f6f2` | Full-page background |
| Paper | `--atelier-paper` | `#fffefa` | Cards and sidebar |
| Ink | `--atelier-ink` | `#1b302b` | Headings and important text |
| Muted | `--atelier-muted` | `#526a60` | Supporting copy |
| Primary | `--atelier-jade` | `#146c58` | Primary actions only |
| Dark primary | `--atelier-jade-dark` | `#0f4f44` | Hover and premium panel |
| Soft primary | `--atelier-jade-pale` | `#e8f4eb` | Selected states |
| Edge | `--atelier-line` | `#dce9df` | Subtle card outlines |
| Warm | `--atelier-warm` | `#f5ead5` | Secondary learning mode |
| Gold ink | `--atelier-gold` | `#a76b37` | Restricted warmth, not body copy |

Only one saturated action color is allowed per view. Warm accents signal a second type of
learning task, never errors or primary navigation.

## Typography and geometry

- Primary interface font: Be Vietnam Pro, with a system sans fallback.
- Chinese characters: Noto Sans SC and fallback.
- Body font minimum: 12px desktop, 11px small mobile for secondary metadata only.
- Headings 16–36px depending on context. Hero display can reach 49px on wide desktop.
- Main container max-width 1510px; large margins consistent on both edges.
- Spacing rhythm: 4, 8, 12, 16, 24, 32, 48.
- Controls: 39–47px high; nav row 44px; mobile bottom navigation >=49px.
- Radius: 11px buttons, 17–20px cards, 23px hero; no randomly different radii.
- Use thin borders and a single quiet shadow recipe. Avoid nesting card inside card unnecessarily.

## Interactive states and performance

- Use semantic buttons with `data-action` and a real navigation target.
- Flashcards use the two-card translateX engine V39. Do not reintroduce 3D fragments or text blur.
- Most transitions 120–200ms, properties limited to transform, opacity and subtle colors.
- Honor `prefers-reduced-motion: reduce`.
- All forms have visible labels, keyboard focus, and readable notices.
- Do not mutate billing, SRS, or imported vocabulary data during visual updates.
- Progress percentages are calculated for the relevant HSK word group, not the total library.
- Experimental access is labelled accurately. Payment creation still charges real money.

## Responsive acceptance test

Run `node tools/atelier-qa-v44.cjs` from repository root with Node 22+, playwright-core
and Chrome/Chromium installed. Audit routes:
home, vocab, roadmap, flashcards, settings, account, pro and checkout.
Widths: 1440, 1024, 768, 390 and 320px.

No horizontal overflow, missing images, missing key navigation or inaccurate labels.

## External references, in user-specified priority order

1. Google Stitch Skills: `google-labs-code/stitch-skills`, system and screen specification.
2. Taste Skill: `leonxlnx/taste-skill`, visual craft and actual-browser acceptance.
3. Impeccable: `pbakaus/impeccable`, audits, layout, type and restraint.
4. Astryx: `meta/astryx`, component and accessibility principles.
5. shadcn/ui and Tabler: reference components and application layouts.
6. Craft Anything: `storytold/craft-anything`, reference-to-implementation comparison.
7. Lucian AI Chat Exporter: `Seokwoooo/lucian-ai-chat-exporter`, animation patterns.

These are references; their runtime packages are not automatically installed. New user-supplied
repositories should be evaluated and appended, not silently replace previous sources.
