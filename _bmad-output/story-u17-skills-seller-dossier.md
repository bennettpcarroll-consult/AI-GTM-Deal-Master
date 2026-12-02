# Story U17: Skills Hub Overhaul — The Seller Dossier & Medallion Grid

## Problem
The `/skills` page rendered 24 accordion dropdowns across 4 lists and 3 flat counter boxes (`0 Certified | 5 Proven | 0 Practiced`), creating accordion fatigue and failing to show the seller's competency shape or provide a shareable dossier moment.

## Solution
1. **Tokens (`src/lib/tokens.ts`)**: Add `provenPaper` (`#f7fcf9`), `crestInk` (`#111318`), and `crestGold` (`#d4a853`).
2. **Seller Dossier Hero (`src/components/skills/seller-dossier-hero.tsx`)**:
   - Pure-SVG **4-axis Competency Diamond Radar** plotting live mastery ratios across Sales Fundamentals, MEDDPICC, Consumption Selling, and Executive Selling.
   - Deterministic **Seller Rank** (`Qualifier` → `Discovery Builder` → `Deal Strategist` → `Enterprise Closer`), compact `Certified / Proven / Practiced` pills, and an `Export Card` button.
   - Quick-action strip (`Daily reps` and `<Company> brief`).
3. **Skill Medallion Grid (`src/components/skills/skill-medallion-grid.tsx`)**:
   - 2×2 grid of Discipline Boards with compact 2-column Medallion Tiles (zero chevrons):
     - **Locked**: Recessed dashed fog-of-war tile (`opacity-50`, `Lock` icon).
     - **Open / Practiced**: Clean white tile with `Circle` ring.
     - **Proven**: Warm paper tint (`provenPaper`) with `profit` border and `Check`.
     - **Certified**: Deep ink (`crestInk`) crest with `crestGold` star emblem.
   - Clicking any unlocked medallion opens a compact `SkillProofModal` showing the skill's definition, strong move vs weak move, and drill links.

## Verification
- `pnpm typecheck`, `tests/rubric/design-system.test.ts`, and `STATIC_EXPORT=1 pnpm build` pass.
- Headless Chrome `1440×900` and `373×667` screenshots confirm zero horizontal scroll and clean layout.
