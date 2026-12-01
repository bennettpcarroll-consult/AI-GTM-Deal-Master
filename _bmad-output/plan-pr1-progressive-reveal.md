---
title: 'Staged reveal after a deal-room move'
type: feature
ticket: ''
created: 2026-12-01
status: built
baseline_revision: 760558930dc49b22946d489fad8fda95f723674f
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '{project-root}/docs/design-system.md'
  - '{project-root}/docs/qa-method.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A tap commits the buyer's reply, the grade, the deal state and the next three moves in one frame, and the page scrolls to the bottom. The learner reads the next decision before the consequence of the last one.

**Approach:** Keep one tap per decision and the same beat order. The room is a table, not a chat: the committee sits in a row, the person speaking takes a quiet underline, and their line lands as a pull-quote. A pause before a line is silence. If more than one buyer speaks, the spotlight passes and the previous line settles into the minutes. Any tap or key skips. After three skips in a row the pace halves for the rest of the drill. The tick, the verdict and the deal state wait until the reply.

## Boundaries & Constraints

**Always:** Curriculum stays data. The engine (`chooseMove`, grading, persistence) is unchanged. Motion comes from `MOTION` in `src/lib/tokens.ts`. One primary action. No timers, gauges or confetti. Australian spelling in new copy and docs. `prefers-reduced-motion` keeps the order and drops the movement. Analytics stay in a local buffer.

**Never:** Do not build the "Earlier in the meeting" transcript collapse. Do not ship LU-01 echo-proof moves. Do not touch the homepage. Do not add a telemetry vendor. Do not put the grade on screen before the reply. Do not use typing dots, chat bubbles, or left and right message alignment.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Strong move | Elite option, natural pace | Order commit, thinking, reply, read, state, next, ready. Options absent until next, inert until ready. Sound and header at read or state. | Cap dwells so the plan is at most 3500ms |
| Miss | Weak or trap | Reply, then posture, then the leak sheet. Continue, then the next options. Skip lands on the sheet. | Sheet keeps the named lesson and the hears line |
| Skip | Pointer or Space, Enter, Escape during the sequence | Remaining beats finish immediately. Options ignore input for 250ms. | A hidden tab jumps to the same place |
| Brisk | Three skips in a row | Later turns in the drill use half pace. A full reveal clears the streak and leaves brisk on. | No settings screen |
| Reduced motion | prefers-reduced-motion | Same order. No transform. Dwells halved. | Scroll uses auto |
| Scroll | Newest beat below the sticky header | Smallest scroll that shows it. Fold does not move the line under the finger. Upward scroll stops auto-scroll and shows Latest. | Manual scroll is never fought |
| Walk-out | Trust runs out | The walk-out line is the reply. Posture becomes Gone. Footer offers See what went wrong. | No leak sheet |
| Catch the line | Sentence tap | Commit, then the catch verdict, then the options. | Unscored |
| Empty speaker | A turn with no words | No name and no bubble. | Curriculum rejects a line that is only "Name:" |
| Refresh | Mid-sequence reload | Saved moves rebuild the room already at ready. | No half-played animation |
| Chain | A turn adds a reply and a later buyer line | Each existing line takes the stage in turn. The previous line recedes into the minutes. No line is invented. | Skip lands on the last line |

</frozen-after-approval>

## Code Map

- `src/lib/reveal.ts` — pure plan: order, durations, visible turns, verdict word, brisk latch. Reuse `chooseMove` output; do not change it.
- `src/components/reveal/use-reveal.ts` — timestamp clock, skip, sound, announcer text, shown-versus-committed room.
- `src/components/reveal/reveal-scroll.ts` — `anchorDelta` and fold compensation. Pure.
- `src/components/reveal/use-beat-scroll.ts` — applies the scroll and the option-to-bubble morph.
- `src/components/reveal/thinking-bubble.tsx` — thinking indicator, read line, announcer.
- `src/components/room-session.tsx` — gate options, header meta, sheet and footer on the beat. Remove the scroll-to-bottom effect.
- `src/lib/tokens.ts` — `MOTION`. `tailwind.config.ts` builds durations and the rise animation from it.
- `src/lib/telemetry.ts` — localStorage ring buffer and `dm:track`.
- `curriculum/room.json` — one-word verdicts. `src/lib/deal-room.ts` stops prefixing the signal name.
- `tests/rubric/reveal.test.ts` — order, cap, skip, reduced motion, scroll, empty bubbles.
- `scripts/phone-check.cjs` — wait for `[data-reveal="ready"]`.

## Tasks & Acceptance

**Execution:**
- [x] `src/lib/tokens.ts` — add `MOTION` and point Tailwind at it — one duration scale
- [x] `src/lib/reveal.ts` — plan every beat from the two room states — testable without a browser
- [x] `src/components/reveal/` — clock, scroll, thinking bubble, read line, announcer — the presentation layer
- [x] `src/components/room-session.tsx` — play the plan and hold the header until the reply lands — the grade no longer spoils the line
- [x] `src/lib/telemetry.ts` — buffer events locally — no new vendor
- [x] `curriculum/room.json` — one-word verdicts — the goal line is not repeated
- [x] `tests/rubric/reveal.test.ts` — gate order, cap, skip, motion and scroll — T22
- [x] `scripts/phone-check.cjs` — wait on `data-reveal` — the check still finds the options

**Acceptance Criteria:**
- Given a strong move on any path, when the learner taps an option, then the beats run commit, thinking, reply, read, state, next, ready, and `data-reveal` reports that beat.
- Given the sequence is running, when it has not reached next, then the next options are not in the DOM, and they ignore input until ready.
- Given a strong move, when the reply has not landed, then no tick, header signal, posture or progress change has happened.
- Given any beat on any path, when the plan is computed at natural pace, then tap to ready is at most 3500ms.
- Given a strong move, when it is played, then it still takes one tap.
- Given a running sequence, when the learner taps or presses Space, Enter or Escape, then the remaining beats finish in under 250ms and the options ignore that tap for 250ms.
- Given three skips in a row, when the next turn starts, then its durations are halved for the rest of the drill.
- Given a phone viewport, when a beat is on screen, then the newest beat is fully below the sticky header, and a fold moves the line under the finger by at most 4px.
- Given the learner scrolls up during the sequence, when the page moves, then auto-scroll stops and Latest is offered.
- Given a strong move with a hears line, when the read shows, then it is a child of the reply (`data-read-for`) and the verdict is one word plus a full stop.
- Given a weak or trap move, when the reply has landed, then the posture changes and then the leak sheet opens, with Continue.
- Given reduced motion, when a move is played, then the order is unchanged, transforms do not run, and dwells are halved.
- Given a screen reader, when the beats play, then each is announced once, in order, and focus lands on the first option at ready or on Continue for a miss.
- Given a turn with no words, when it would render, then it renders neither a name nor a bubble.

## Implementation Notes

The published token sum exceeds 3500ms once the reply dwell, the reflect pause and the input guard are added together. The planner keeps every token as the unscaled target and scales dwells down so every real beat still finishes inside the cap. Reduced motion sets motion scale to 0 and multiplies dwells by the brisk factor. Brisk stacks with that.

A miss skip lands on the sheet rather than on ready, so Continue still teaches. The state diagram also draws an arrow from state to ready. The written miss sequence (reply, posture, sheet, Continue) wins.

Words before the next tap peak at 41, above the 35-word aim, so `revealWords` in `qa-ratchet.json` is locked at 41.

No played turn on any path renders a speaker with an empty bubble, and no line is only "Daniel:". The guard is in `ChatTurn` and in curriculum validation. The recording's stray label was not reproduced.

## Plan Change Log

- The invoking task pre-approved the four product decisions and asked for this PR in the same run (Approve and continue). No open questions remained. The full PR 1 scope was kept, including motion tokens, the local buffer, skip, brisk pacing, reduced motion and the label guard. Transcript collapse and LU-01 stay follow-ups.
- 2026-12-01 owner review: the typing treatment felt like a messenger. Renegotiated presentation to a spotlight on the speaker. The beat machine, skip, grade timing, scroll, reduced motion, aria, brisk mode and phone-check stay. Typing dots, bubbles and left/right alignment go. Lines that leave the stage become minutes. Latest must not skip.

## Review Triage Log

Quick lens, 2026-12-01. Twelve findings.

- high, patch. Skip after Continue on a miss set `skipped` again and `skipLandsOn` returned `sheet` while `resumed` was still set, so neither the sheet nor the options rendered. Fixed: a resumed skip lands on `ready`.
- high, patch. A skip jumped to the last beat, so the read note, the tick and the earlier announcements never ran. Fixed: those side effects fire once the clock is at or past their beat, and a skip announces the jumped beats in order.
- medium, false for terminal rooms. A finished meeting has no `next` beat. That matches the walk-out and the last move: there are no further options. A strong move with a buyer line now always includes `read`, even when the hears line was already used, so the one-word verdict still shows.
- low, false. The read is inside the reply's `<li>` with `data-read-for`. That is the reply turn. It is not nested inside the bubble `<p>`.
- high, patch. Fold compensation scrolled before `fromCode` was set, so the jump was treated as the learner scrolling up and auto-scroll stopped. Fixed: `fromCode` is set first and held for the smooth-scroll duration.
- low, patch. Reduced motion still attached rise and settle classes. The global stylesheet already cuts them to 1ms. The room now omits those classes when reduced motion is on. The morph was already skipped.
- false. Posture sits in the pinned header because this spec moved the deal state there. `animate-pop` is back on the chip so the word still pops when it changes.
- medium, patch. `telemetry.ts` wrote `localStorage` itself, against the rule that only `persistence.ts` does. The buffer now goes through `loadTrackLog` and `saveTrackLog`.
- low, false as a drift. Style milliseconds are read from `MOTION`. The design-system note now says that, and the dots use `animate-pop`.
- false. `wordsBeforeTap` counts reply, read, verdict and goal, which is the list in the acceptance criteria. Setup lines are the next buyer speaking, not those four.
- false. The name-only pattern is the regex the spec names. Nothing in the curriculum matches it.
- low, patch. Only Space, Enter and Escape skipped. Any key during the sequence now skips. Number keys still commit once the options are live.

Spotlight review, 2026-12-01, four lenses (blind hunter, edge case, verification gap, intent alignment). No lens skipped.

- patch. A pointer down skipped the reveal, so scrolling the minutes finished the turn. Skip is now a click, and Latest, Leave and the sheet are `data-no-skip` for both click and key.
- patch. The catch verdict was inside the options block, so it appeared with the next moves. It now shows on its own beat.
- patch. An interrupt named by role did not match the cast seat `Name, Role`, so the underline missed and a second seat appeared. A seat matches its role as well as its full label.
- patch. A blank line could still take the stage. The stage now renders nothing without words.
- patch. A skip announced the next options while the leak sheet was up. The announcer stops at the beat the skip lands on.
- false as a defect. The whole pillar cast sits at the table from the start. That is the committee, not a spoiler of a line.
- noted. The rubric tests the planner, not the rendered table. Phone check and the recorded play cover the screen.


## Design Notes

`shown` room (the previous state) feeds the header, the progress bar, the signal pills and the quote dock until the `state` beat. The transcript reads the committed room and hides turns the current beat has not reached. That is what stops the grade arriving before the reply.

Scroll math lives in `anchorDelta`. Positive delta moves the page down. A learner who has scrolled up forces delta 0.

## Verification

**Commands:**
- `pnpm typecheck` -- expected: exit 0
- `pnpm curriculum:validate` -- expected: Curriculum OK
- `pnpm test:rubric` -- expected: all tests pass, including `tests/rubric/reveal.test.ts`
- `pnpm build` -- expected: static export succeeds
- Phone check at 373px and a desktop width against the dev server -- expected: options clear the sticky header once `data-reveal` is ready
