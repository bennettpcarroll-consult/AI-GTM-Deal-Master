---
title: 'L1: Logos on white, neutral onboarding tiles'
type: feature
ticket: ''
created: '2026-12-01'
status: built
baseline_revision: '760558930dc49b22946d489fad8fda95f723674f'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran:
  - quick
review_loop_iteration: 0
context:
  - '{project-root}/docs/design-system.md'
  - '{project-root}/docs/brand.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Onboarding paints a layer tint behind third-party logos and behind the step 1 and step 3 tiles. Foundation Models uses `people.soft` `#f6ebff`, so "Who do you sell for?" sits on pink. Violet is the people pillar, not a UI accent, and profit green is done and progress, so those layer colours are outside their jobs.

**Approach:** Company marks render at 48×48 directly on `bg-paper`, with no tile, fill or border. A missing or failed mark falls back to an ink initial on a neutral `bg-deep` tile. Step 1 and step 3 glyph tiles, and the step 3 "Your seat" card, use the same neutral pair. `LAYER_STYLE` stays on Competition, Concept and Recap. The homepage is untouched.

</frozen-after-approval>

## Implementation Notes

Oneshot: the edit is under 100 lines, confined to the logo component, the start page, the logo tests and one design-system sentence. Benney approved the Living Table synthesis, including neutral onboarding tiles (decision 2), so there is no open question.

- `CompanyMark` renders the image at 48×48 with no wrapper. The fallback initial uses `bg-deep`, `text-ink` and `rounded-panel`. `CompanyLogo` no longer takes `tint` or `color`, and always asks for the light mark because the surface is paper.
- Step 1 and step 3 pass `BRAND.deep` and `BRAND.ink` to `IconTile`. The seat card uses `bg-deep` (a utility, so it wins over `.card`'s `bg-paper`) and `text-ink` on the label.
- `LAYER_STYLE` stays in `competition/page.tsx` and `market-lesson.tsx`. Concept and Recap keep `PILLAR_TINT`. The homepage was not edited.
- Docs: one sentence in `docs/design-system.md` §5, the onboarding colour clause in `AGENTS.md`, and the logo pack README so it no longer tells the next change to keep the tinted tile.
- Measured after the change, Foundation Models step 2: the mark is an `img`, 48×48, background `rgba(0, 0, 0, 0)`, border 0. Step 3 seat and industry tile: `rgb(244, 245, 247)` (`deep`) with label `rgb(14, 17, 22)` (`ink`). Before, the same surfaces were `rgb(246, 235, 255)` (`people.soft`).

## Plan Change Log

## Review Triage Log

Quick lens, one pass. Three findings.

- low, rejected. `start/page.tsx` deep `IconTile` matches `.choice[aria-pressed='true']` (`bg-deep`), so the chip edge vanishes on a selected step 3 row. The ink glyph, the ink border and the tick still show the pick. A contrasting fill would break "every IconTile is deep". The hairline token is 9% ink and would not restore the chip. Not patched.
- medium, patched. The new colour sentence named Competition, Concept and Recap as the home of layer colours, and left out the market briefing, which still uses `LAYER_STYLE`. Concept and Recap use `PILLAR_TINT`, not `LAYER_STYLE`. `docs/design-system.md` and the `AGENTS.md` clause now say that. Evidence: `market-lesson.tsx` still imports `LAYER_STYLE`; concept and recap import `PILLAR_TINT`.
- low, patched. `src/lib/logos.ts` still described a 48px `IconTile`. The header and `tileMark` comment now say the mark sits at 48×48 on paper with no tile. A stale comment would send the next change back to the tinted tile.

## Verification

**Commands:**
- `pnpm typecheck` -- expected: exit 0
- `pnpm curriculum:validate` -- expected: exit 0
- `pnpm test:rubric` -- expected: exit 0
- `pnpm build` -- expected: static export succeeds
- `node scripts/phone-check.cjs <local-or-preview-url>` -- expected: options clear the header at 375×667

**Manual checks (if no CLI):**
- `/start` steps 1 to 3 at 373 and 1440: no pastel behind logos, marks on paper, fallback and seat card on `deep`, layer colours still on Competition, Concept and Recap. Homepage unchanged.
