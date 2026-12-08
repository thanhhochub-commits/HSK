# HSK Duck · V8.23 design review

## Product
Vietnamese learners of Mandarin, HSK 1–9. Preserve the duck logo, burgundy/cream identity, Vietnamese/Chinese legibility, all 823 lessons, six learning stages, saved progress, exam validation and attribution.

## Review method
Read the public GitHub documentation of pbakaus/impeccable and Leonxlnx/taste-skill. Apply critique, typeset, layout, adapt, animate, harden and polish principles manually; neither external agent skill nor its CLI is executed in this release. The existing product is an application, not a marketing landing page; no unnecessary new photography, gradients or heavy animation.

## Design decisions
- A final scoped CSS layer defines common spacing, surfaces, radius, focus and short state transitions. Existing feature styles are preserved for safe rollback.
- Improve hierarchy, remove redundant visual noise, keep readable bilingual text. Current lesson is emphasized consistently. Search within the roadmap filters the existing lesson list without replacing DOM or losing lesson IDs.
- Responsive controls, wrapping, visible keyboard focus and reduced-motion behavior. Keep learning navigation visible while studying on wide screens.
- No new production dependency. Reuse existing browser audit for layout, contrast, typography, vocabulary integrity and all lesson/assessment routes. Add regression coverage for search and reduced motion.

## Release gate
Review pull request, require passing GitHub Actions on the exact head commit, then merge. Cloudflare deployment verification is separate from GitHub success. External exam media still depends on authorized access; no new claim of ownership or licensing.
