# Story U5: Tethered, Dead-Center Flow Bar & Clearly Defined Progress

**Date:** 2026-12-01  
**Branch:** `u5/tethered-flow-bar`  
**Owner:** Antigravity (Design-First System Overhaul — follow-up to U4)

## Problem Statement

Live review of `/start` (`Screenshot_2026-12-02_at_12.24.49_pm.png`) identified a systemic header defect across every focused flow (`StepBar` and the Deal Room sticky bar):
1. **Asymmetric off-center drift:** `flex` with `mx-auto` on the progress bar and `ml-auto` on the right slot pulls the progress bar noticeably left of center whenever left (`44px` back icon) and right (`180px+` breadcrumb or `SignalTracker`) differ in width.
2. **Untethered, undefined progress bar:** A lone green bar with no bordered capsule, no discrete step boundaries, and no attached step/move counter reads like a bolted-on loading bar floating in empty air.
3. **Duplicate indicators & CI regression on `/start`:** Having a clickable `<button>` step rail inside the `/start` card duplicated the top bar's progress and breadcrumb, and caused `scripts/phone-check.cjs` (which clicks the first enabled labeled button on `/start`) to click back to Step 1 instead of selecting a company.

## Design Solution

1. **`.flow-bar` 3-column desktop grid (`src/app/globals.css`):**
   - Mobile (`< lg`): compact `flex h-14 items-center gap-3`.
   - Desktop (`lg+`): `grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr)` with `justify-self` anchors (`start`, `center`, `end`), locking the progress cluster mathematically dead-center on the 1440px axis regardless of left/right text lengths.
2. **Tethered `.flow-progress` capsule & segmented `ProgressBar` (`src/components/ui.tsx`):**
   - Grounded bordered white capsule (`rounded-full border border-rule-strong bg-paper px-4 py-2 shadow-sm` from `lg+`) housing both the track and its explicit `tabular-nums` count (`Step 2 of 3 · Company`, `2 of 6`, `Card 1 of 3`).
   - Flows with `max <= 6` (onboarding, concept, briefing, 6-beat Deal Room drills) render crisp separated segments with visible bordered empty slots (`bg-muted ring-1 ring-inset ring-rule`) and profit-green filled slots (`bg-profit`); longer flows render a clearly bordered continuous track.
3. **Unified adoption across every flow:**
   - `/start`: dead-center `Step N of 3 · Category/Company/Industry`, right-aligned breadcrumb only once picked (no duplicate `1 of 3`), and removal of the redundant `<ol>` `<button>` rail inside the card (restoring `phone-check.cjs` live-site pass).
   - Deal Room (`src/components/room-session.tsx`): identical `.flow-bar` grid with dead-center `.flow-progress` (`0 of 6` → `6 of 6`) between left `× · PILLAR · DRILL` and right `SignalTracker`.
   - `/briefing`, `/concept/[tier]`, `QuestionFlow` (`/reps`, `/review`, `/challenge`): tethered captions inside `StepBar` with zero floating duplicate counters on the right.

## Acceptance Criteria

- [x] `.flow-bar` and `.flow-progress` defined in `src/app/globals.css` with zero off-scale tokens or `font-size:`.
- [x] `ProgressBar` renders discrete bordered segments for `max <= 6` and a tethered `tabular-nums` caption.
- [x] `StepBar` and the Deal Room header both use `.flow-bar`.
- [x] `/start` renders no labeled `<button>` before `.choice` cards so `scripts/phone-check.cjs` passes cleanly.
- [x] Rubric gates in `tests/rubric/layout.test.ts` and `tests/rubric/choice-board.test.ts` lock these invariants in CI.
- [x] Visually audited at `1440×900` in headless Chrome across `/start` (Steps 1–3) and the Deal Room, and verified with `phone-check.cjs` + `pnpm ci:local`.
