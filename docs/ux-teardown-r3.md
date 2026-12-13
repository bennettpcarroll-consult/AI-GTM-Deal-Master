# DealMaster UX/UI teardown prompt: Round 3 (run the deal, not the drill)

Dec 13, 2026 · @Benney

**Not run. Folded into Round 7 of the three-model flywheel (`docs/flywheel/round-7.md`, H1 to H7 in Part 2).**

## How to run this loop

This doc is the prompt. Everything from section 1 down is addressed to the reviewing agent (Antigravity). This section is for Benney. The full loop, and how each round feeds the next, is in `docs/ux/flywheel.md`.

1. Give the agent repo access, this file and the screen pack in project files `ux-teardown-r3/screen-pack/`: `p1d1` (Foundation Models × Banking, Pillar 01 · Drill 1 at 1440×900, 1280×800 and 390×844), `p1d2` (Drill 2 with the interrupt and a walkout, 1440 and 390) and `p2d1-harness` (Agentic Harness × Banking, Pillar 02 · Drill 1, 1440).
2. Kick off with: *"Execute docs/ux-teardown-r3.md. Return the output in exactly the section 7 format and save it as docs/ux-teardown-r3-antigravity.md."*
3. Claude's own read is sealed in project files (`ux-teardown-r3-claude-sealed/`), not in the repo. Don't give it to the agent.
4. Pass the output back to Claude to synthesise, build in waves, re-score, and write the Round 4 prompt.

## 1. Role and mission

Same three hats as Round 2: principal product designer, narrative and tactics game designer, former enterprise AI account executive.

Round 1 made the room readable. Round 2 made it alive, real and useful: your line lands on the table, the addressed buyer thinks, the reply is spoken, silent seats react when a move touches their job, the buyer's words lie on the table as evidence, the top bar names the part of the meeting, a long silence shows on the speaker's seat, and the debrief leads with the deal, opens each move, hands you a follow-up to copy and keeps call notes in the Brief. Read `docs/ux-teardown-r2-output.md` sections I and J first: what was built, what was rejected and why, and the re-score.

Round 3 is about the **deal across meetings** and **craft at premium level**:

1. **Coherent:** the room's systems (coach, listeners, silence tell, agenda, evidence, voices, posture) agree with each other and with the moment. Nothing speaks out of turn.
2. **Continuous:** a deal is a run of meetings. What happened last time should be felt in the first seconds of the next one, and the player should feel the account move across pillars.
3. **Premium:** surfaces, elevation, type, density and motion read as a top-tier product (H7 in Round 2 was not taken on).
4. **Broad:** every finding must hold on more than one path. Check the interrupt drill, a walkout, Pillar 02 and the phone.

The owner's standing brief still applies: bring it to life, never flatten or sedate it.

Write no production code. Throwaway prototypes in Pass 7 are the only exception.

## 2. Product context (as of 2026-12-13)

As Round 2 (`docs/ux-teardown-r2.md` section 2), plus what Round 2 built (PRs 248 to 252, `HANDOFF.md`):

| System | Where |
| --- | --- |
| Your line on the table, thinking dots, held prompt | `room-session.tsx` (`heldTurn`, `thinkingSpeaker`), `thinking-bubble.tsx` (`onTable`) |
| Listener reactions | `src/lib/listeners.ts`, words in `curriculum/room.json` `listener_cues` |
| Evidence slips | `wide-table-stage.tsx` `EvidenceSlips` |
| Agenda phase | `src/lib/agenda.ts`, `room.json` `agenda` |
| Silence tell | `MOTION.beat.silence`, `room.json` `silence_tell` (Benney's exception to the timers rule) |
| Voices | `src/lib/audio-director.ts` (`CLIP_PATHS`), `SpokenLine` in `room-session.tsx` |
| Debrief: headline, call timeline, follow-up, next meeting, "up from" | `room-session.tsx` (`CallMoment`, `FollowUpCard`), `src/lib/follow-up.ts` |
| Call notes (Deal Book) | `src/app/brief/page.tsx` `CallNotes` |

Retired in Round 2, do not bring back: the term-sheet slider and the stance picker (each mapped one fixed control to the elite move), and the generic shared-responsibility board (the same three ops lanes after every interrupt, with a hover preview that gave the answer away).

## 3. North star: run the deal, not the drill

Hold every finding to four tests:

1. Would a seller recognise this from a real enterprise AI deal in 2026?
2. Does the room behave like one room: do its parts agree about what just happened?
3. Does the next meeting know what the last one did?
4. Would a design lead at a top product company ship this surface as it is?

## 4. Starting hypotheses: verify or refute them, then go further

At least half of your findings must be ones not listed here.

- H1. Some room systems contradict the moment (for example, a coach line that still talks about "the next turn" after the meeting has ended).
- H2. The miss is louder than the meeting: on a weak or trap move, more surfaces turn red than the one that should.
- H3. The last turn is still a report, not a meeting ending.
- H4. The start of a meeting does not show what the last meeting left behind.
- H5. Faces, names and roles are not always consistent across paths.
- H6. The phone gets a reduced version of the new life (listeners, evidence, silence).
- H7. The premium bar: shadows, surfaces, type sizes and chrome density.

## 5. Method: run these passes in order

As Round 2 section 5 (capture, re-score, aliveness and realism audit, lens teardown, benchmarks, look around corners, prescribe, prototype the top 3), with two changes:

- **Pass 1** re-scores Round 2: fill the After column of the Round 2 scorecard from these captures, ticket by ticket, against `docs/ux-teardown-r2-output.md` sections I and J.
- **Pass 2b, coherence audit (new):** for each beat of one turn, list every system that shows something (coach, listener, silence, agenda, evidence, voice, posture, verdict, floor). Mark any two that disagree, and any that speak when the meeting is over.

## 6. Guardrails

Round 2 section 6 applies in full. Also:

- The silence tell is allowed only as built: one score-free line, once per beat, never drawn as a clock, off under reduced motion. The agenda minutes readout and a timed interrupt window are held by Benney: challenge them only in section H.
- Do not propose a board, slider or picker whose controls map to the move's grade before the pick.
- Table artifacts must come from the path's own content (buyer turns, the arc, the deal block), never a generic list shared by every path.

## 7. Output format: return exactly this

Use the Round 2 section 7 format (A to H). IDs: findings carry an `R3-` prefix (R3-G01, R3-B01, R3-T01, R3-C01); tickets continue at UX-32; logic tickets continue at L-09. Both Round 2 reads used overlapping IDs, so the prefix keeps the synthesis clean.
