# Story U15: Editorial Role Archetype Character System (Wave 3)

## Problem
In the Deal Room, `TableStrip`, `StageLine`, and `ConversationHistory` used identical monochrome `rounded-full` initial circles (`HT`, `FD`, `HM`, `HR`). Every stakeholder looked visually identical, forcing learners to read every title on every beat and lacking subtle posture cues.

## Solution
Implement the Editorial Role Archetype Character System (`deal_room_character_system_spec.md`):
1. **Tokens (`src/lib/tokens.ts`)**: Add 8 muted mineral wash hexes (`MINERAL_WASH`) plus `warmPaper` (`#FFFDF9`) and `coolPaper` (`#F8F9FB`).
2. **Deterministic Mapping (`src/lib/role-archetypes.ts`)**: Map any `speakerRole` into 8 archetypes (`finance`, `risk`, `legal`, `tech`, `ops`, `innovation`, `executive`, `gtm`) with `assignRoomArchetypes(seats)` guaranteeing zero duplicate `(archetype, variant)` pairs in the same room.
3. **Editorial Portrait (`src/components/reveal/role-portrait.tsx`)**: Soft squircle (`rounded-tile`, `14px`) with minimal ink-line gender-neutral editorial bust SVG (3 variants per archetype), 14px Lucide role emblem badge, and `320ms` posture micro-states (`open`, `leaning_in`, `guarded`, `prefers-reduced-motion` safe).
4. **Integration**: Wire `RolePortrait` into `TableStrip` (warm paper active seat + `-translate-y-0.5` lift, recessed inactive seats), `StageLine`, and `ConversationHistory`.

## Verification
- `pnpm typecheck`, `pnpm curriculum:validate`, `pnpm test:rubric`, `STATIC_EXPORT=1 pnpm build` pass.
- Headless Chrome `1440×900` and `375×667` screenshots confirm distinct portraits, zero duplicates in the same room, and all 3 `YOUR MOVE` options above the fold.
