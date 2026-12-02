# Story U6: Sliding Conversation Window, Always-Anchored Deal Sheet & Clean Room Header

**Date:** 2026-12-01  
**Branch:** `u6/sliding-conversation-window`  
**Owner:** Antigravity (Loom Review: *Improve Chat Header Anchoring and Scrolling*)

## Problem Statement

Live Loom walkthrough (`afd7cc625065452f995e996694338aea`) revealed two compounding Deal Room layout defects plus header clutter:
1. **Unbounded vertical conversation feed:** Rendering every prior turn from Turn 1 to Turn N pushed the active buyer line and move options 1,500px–2,500px down the page, forcing constant up-and-down scrolling and severing visual anchoring to the top bar.
2. **Broken sticky `DealSheet`:** `.room-grid` had `items-start`, which shrunk the right column wrapper to `DealSheet`'s own height so `lg:sticky lg:top-20` never stuck—causing *At the table* and *Signals to win* to scroll completely out of view past Turn 2.
3. **Header clutter:** The Deal Room top bar repeated the drill title (`· Decision criteria and process`) on the left and duplicated the desktop `DealSheet` signals (`Criteria · Process v`) on the right.

## Design Solution

1. **Sliding conversation window (`src/components/reveal/thinking-bubble.tsx`):**
   - `ConversationHistory` keeps only the immediately preceding exchange (`RECENT_WINDOW = 2` turns) visible in a compact, subtly receded band (`opacity-75`) above the active `StageLine`.
   - Older turns automatically slide out of the live feed behind a quiet, collapsed-by-default toggle (`N earlier turns`), which auto-collapses when the next turn arrives so every beat from Turn 1 through Turn 6 flows cleanly in a single desktop screen with zero scroll drift.
2. **Always-anchored `DealSheet` (`src/app/globals.css`, `src/components/room-session.tsx`, `src/components/reveal/deal-sheet.tsx`):**
   - Removed `items-start` from `.room-grid` so the right column stretches to the full grid height and `lg:sticky lg:top-20` on `DealSheet` stays pinned beside the conversation at all times (even when earlier turns are expanded).
   - Added `data-signal-pill={signal}` to `DealSheet` signal rows and updated `QuoteDock` to target the visible pill so verified buyer quotes fly straight into *Signals to win* on desktop and into `SignalTracker` on mobile.
3. **Streamlined Deal Room header (`src/components/room-session.tsx`):**
   - Removed the redundant `· {title}` subheader from the left slot (`×` + `kicker` only).
   - Scoped `SignalTracker` to `lg:hidden` (mobile/tablet where `DealSheet` is hidden), leaving desktop's top bar crisp and uncluttered.

## Acceptance Criteria

- [x] `ConversationHistory` caps live prior turns at `RECENT_WINDOW = 2` and folds older turns into a collapsed-by-default disclosure that resets on turn advance.
- [x] `.room-grid` no longer applies `items-start`, keeping `DealSheet` genuinely sticky at `lg:top-20`.
- [x] Deal Room header drops the redundant `· {title}` subheader and hides duplicate `SignalTracker` on `lg+`.
- [x] Rubric assertions in `tests/rubric/stage.test.ts` lock these invariants in CI.
- [x] Visually verified in headless Chrome across Turns 1 → 6 at `1440×900` (`scrollY === 0`, right rail visible on every turn) and `375×667` mobile.
