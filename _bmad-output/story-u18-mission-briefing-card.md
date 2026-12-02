# Story U18: Pre-Room Mission Briefing Card & System Hierarchy

## Problem
The Pre-Room Briefing (`phase === 'brief'`) used a 12-column split with a giant empty left card, a skinny right sidebar with a 7-line `ACCOUNT` paragraph wall, duplicate `PILLAR 01 · DRILL X OF Y` kickers, generic `You will meet...` boilerplate, and a detached floating `Enter the room` CTA.

## Solution
Replace the 2-card split in `src/components/room-session.tsx` (`phase === 'brief'`) with one centered **Mission Briefing** card (`max-w-stage mx-auto`):
1. **Header Band**: Title, 1-line setting, `WIN` signal pills (no duplicate kicker, no decorative icon tile).
2. **50/50 Body Band (`border-t border-hairline`)**:
   - **Left (`IN THE ROOM`)**: Actual committee stakeholders rendered with `RolePortrait` (`size="md"`) + crisp role title (zero `"You will meet..."` boilerplate).
   - **Right (`ACCOUNT INTEL`)**: Deterministically split `situation` on sentence/semicolon boundaries into up to 3 scannable `•` bullets.
3. **Integrated Footer Band (`border-t border-hairline bg-deep/60`)**: `Press Enter to start` (or pass rule) on the left, anchored `Enter the room` CTA on the right, plus `Enter` key binding.

## Verification
- `pnpm typecheck`, `tests/rubric/design-system.test.ts`, and `tests/rubric/stage.test.ts` pass.
