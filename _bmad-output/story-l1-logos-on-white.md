---
title: 'L1: Logos on white, neutral onboarding tiles'
type: story
status: built
baseline_revision: '760558930dc49b22946d489fad8fda95f723674f'
plan: '_bmad-output/plan-l1-logos-on-white.md'
---

# Story L1: Logos on white, neutral onboarding tiles

**As** a learner **I want** the company marks on clean white **so that** onboarding looks like one product, not a pastel per layer.

## Acceptance criteria

- Given any of the 23 seats, when step 2 renders, then the mark has no background fill and no wrapper tile.
- Given a failed or missing image, then the fallback is a `bg-deep` tile with an ink initial.
- Given step 1 and step 3, then every `IconTile` is deep with an ink glyph.
- Given step 3, then "Your seat" is `bg-deep` with an ink label.
- No `LAYER_STYLE` import remains in `start/page.tsx`.
- Layer colours stay on Competition, Concept and Recap.
- The homepage is untouched.

## Notes

Benney approved the Living Table synthesis (decision 2): neutral `bg-deep` and ink on steps 1 and 3, naked logos on `bg-paper` on step 2. `LAYER_STYLE` stays for the screens that still name a market.
