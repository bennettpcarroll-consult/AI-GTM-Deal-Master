# Story U19: Locked Drill Shell — Zero Layout Shift Between Deal Setup & Deal Room

## Problem
Deal Setup (`phase === 'brief'`) rendered in a centered `max-w-stage` card while Deal Room (`phase === 'room'`) expanded to the 2-column `room-grid`, causing container width snap, vertical axis jump, header chrome drift, and teleporting stakeholders/right rail.

## Solution
Lock both `phase === 'brief'` and `phase === 'room'` in `src/components/room-session.tsx` to the exact same `room-grid` two-column shell (`1fr` main stage + `288px` persistent `DealSheet` right rail), `flow-bar` top bar (with `StepProgress` mounted in both phases), and `TableStrip` top band (`phase="setup"` in `brief` for neutral preview, `phase="active"` in `room`).

## Verification
- `pnpm typecheck`, `tests/rubric/design-system.test.ts`, and `tests/rubric/stage.test.ts` pass.
