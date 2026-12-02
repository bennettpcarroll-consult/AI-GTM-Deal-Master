# Story U12: Progressive Reveal on Skills Page

## Problem
On `/skills`, all 24 skills across all 4 families were expandable `<details>` accordions with full definitions, strong moves, and weak moves—even for skills taught only in locked pillars. This created visual clutter and spoiled future modules.

## Solution
Mirror `/path` progressive reveal in `src/app/skills/page.tsx`:
- A skill is unlocked when `level > 1` or at least one `{ tier }` in `whereTaught(curriculum, skill.id, trajectory)` satisfies `tierUnlocked(trajectory, tier, state.reviewer)`.
- **Unlocked skills**: remain expandable `<details>` accordions with definition, strong move, weak move, and drill links.
- **Locked skills**: render as a quiet, non-expandable `LIST_ROW` in `text-slate` with a `Lock` icon (no chevron, no spoiler content).

## Verification
- `pnpm vitest run tests/rubric/design-system.test.ts` and `STATIC_EXPORT=1 pnpm build` pass.
- Headless Chrome screenshot at `1440×900` confirms unlocked Pillar 1 skills expand while locked-pillar skills show as locked rows.
