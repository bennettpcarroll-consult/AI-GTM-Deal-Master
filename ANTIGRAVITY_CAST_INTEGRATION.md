> **Historical (added 2026-12-04, PR 168, since applied).** This was a one-off handoff spec. It is superseded by `AGENTS.md` and `docs/design-system.md`; do not execute it.

# Antigravity Integration Guide — 72-Portrait Cast Framework (`cast-13` to `cast-84`)

## What's Included
1. `public/avatars/cast-13.webp` through `public/avatars/cast-84.webp` — **72 style-locked 128×128 WebP portraits** (36 feminine on odd IDs, 36 masculine on even IDs).
2. `src/data/cast/cast-registry.ts` — Canonical `PORTRAIT_MANIFEST` mapping every portrait to a **globally unique, gender-appropriate `firstName` + `lastName`**, `seniority` (`exec` / `vp` / `lead`), and `roleArchetypes`, plus:
   * `allocateDealRoomCast(accountId, roleSlots, globalUsedIds)` — deterministic role-aware allocator that guarantees zero duplicate portraits and zero duplicate names inside any Deal Room (and zero cross-path repeats across all 7+ flagship paths).
   * `validateCastInvariants(dealRooms, flagshipAccountIds)` — build-blocking CI gate for `pnpm validate:cast`.

## 3-Step Integration for Antigravity
1. **Unzip into repo root** so `public/avatars/cast-13.webp`–`cast-84.webp` and `src/data/cast/cast-registry.ts` land in place.
2. **Wire `role-archetypes.ts` to `allocateDealRoomCast()`:**
   * Pass a single shared `const flagshipUsed = new Set<string>()` when building the 7 default paths so all 28–42 flagship stakeholders receive 100% unique faces and names (zero repeats across paths).
   * Always render portraits from `stakeholder.src` (never array-index modulo) across `/path/`, `/room/:pillar/:drill/`, and Debrief.
3. **Wire `validateCastInvariants()` into `pnpm validate:cast` (and `pnpm build`):**
   * Pass your compiled `dealRooms` map and `FLAGSHIP_ACCOUNT_IDS` to `validateCastInvariants()`.
   * Also verify every `PORTRAIT_MANIFEST[i].src` exists in `public/avatars/`.
