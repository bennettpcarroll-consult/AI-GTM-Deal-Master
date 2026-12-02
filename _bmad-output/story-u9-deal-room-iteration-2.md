# Story U9: Deal Room Iteration 2 — Calm Single-Beat Rhythm, Top Table Strip & Inline Commit-React-Continue

**Date:** 2026-12-01  
**Branch:** `u9/deal-room-iteration-2`  
**Owner:** Antigravity (`antigravity_iteration_2_brief.md` + Loom `a6e9f7d2b30a449a90e9964854051b2a`)

## Problem Statement

Iteration 1 still suffered from four UX friction points in the live Deal Room:
1. **Split-attention sidebar:** `AT THE TABLE` stacked above `SIGNALS TO WIN` in the right rail forced horizontal eye ping-pong on every speaker change.
2. **Competing visual blocks:** Prior turns, `HEARS` notes, new bold quotes, and 3 move options competed at full weight simultaneously.
3. **"Silent snap" transitions:** Clicking an option immediately incremented earlier turns, injected the buyer's reply + `HEARS`, updated the signal rail, and rendered the next 3 options in one jump.
4. **Green overload:** Persistent green `Leaning in` badges on every seat diluted the visual pop of verified buyer proof.

## Design Solution

1. **Top `TableStrip` (`src/components/reveal/table-strip.tsx`):** Single-row committee strip above the active Stage on desktop (`>= 1024px`) with one lit floor seat (`bg-ink text-white` avatar, `border-ink`, downward `.floor-pointer`, `240ms` transition), dimmed inactive seats (`opacity-55`), and zero title truncation. Right rail (`18rem` / `288px`) now holds **only** the Deal Forecast + `SIGNALS TO WIN`.
2. **Strict one-beat focus (`src/components/reveal/thinking-bubble.tsx`):** Replaced inline prior turns with a 1-line `PriorWhisper` (`N earlier turns · Last: … ▸`) that opens a slide-over `TranscriptDrawer` on click.
3. **`Commit → React → Continue` rhythm (`src/components/room-session.tsx`):**
   - **State A (Prompt):** Top `TableStrip` + `PriorWhisper` + Active Statement Card (handoff cue, target signal badge, `.t-stage` quote) + 3 `YOUR MOVE` cards (`Keys 1–3`).
   - **State B (Reaction):** Replaces the 3 move options inline with committed move + buyer's verbatim reply + `HEARS` margin note (`<= 8px` gap) + matching signal unlock badge (`+ Signal · Opened` / `+ Signal · Verified`) + one primary `Continue` button (`Enter`) — or `See your debrief` on the final move. Never displays `HEARS` alongside the next turn's options.
   - **State C (Advance):** `Continue` folds the completed beat into `PriorWhisper`, glides the `TableStrip` spotlight to the next speaker with a handoff cue, and reveals the next beat cleanly.
4. **Live Signal Dock (`src/components/reveal/deal-sheet.tsx`, `src/app/globals.css`):** `Open` (neutral slate) → `Opened` (warm amber `value`) → `Verified` (profit green) with a `320ms` `.signal-settled` highlight pulse (`prefers-reduced-motion` safe) whenever a move upgrades a signal.
5. **Calm colour system (`table-strip.tsx`, `presences.tsx`, `deal-sheet.tsx`):** Neutral slate for default `Open` and baseline `Leaning in`; ink for active speaker; profit green strictly for verified proof and progress; amber for `Opened` signals; leak red for `Guarded` posture and miss lessons. Debrief screen untouched.
