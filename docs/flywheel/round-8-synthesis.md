# Round 8 synthesis: one question, one answer

Dec 13, 2026 · three sealed reads: Grok (A, `round-8-grok.md`), Antigravity (B, `round-8-antigravity.md`), Claude (C, `round-8-claude.md`). Ledger with every verdict: `docs/qa/2026-12-13-round-8-10x.md`.

Benney's brief: cut the overload and fix the hierarchy; take out duplicates such as "X hears"; one anchor from the brief's ambition to the tactic in the room; prep as one team conversation in the room's tone. The voice went off before the round (PR 264).

## 1. What all three saw

The three reads were sealed and still counted the same thing. On a weak reply beat at 1440: Grok counted nine competing things, Antigravity 22 blocks and six voices, Claude nine readings of one moment. Before meeting 2, all three found two white forms with two picks, and none of the three could say why the player was in the meeting once it started.

## 2. Convergence matrix

| Theme | A | B | C | Count | Build |
| --- | --- | --- | --- | --- | --- |
| T1 One beat, one voice: cut "X hears", the coach strip leaves the stage | A-001, A-005, A-006, A-022 | B-002, B-003, B-010 | C-001, C-002, C-005, C-011 | 3/3 | W1, first |
| T2 One team huddle replaces the Strategy Room and the briefing | A-002, A-011, A-012, A-014, A-017 | B-001, B-013, B-014, B-015 | C-007, C-009 | 3/3 | W2 |
| T3 One anchor sentence from the huddle to the room to the debrief | A-003, A-015 | B-004 | C-010 | 3/3 | W2 |
| T4 One red per miss | A-007 | | C-002 | 2/3 | W1 |
| T5 The header becomes one line | A-004, A-023 | B-007, B-011 | C-006 | 3/3 | W1 (dead controls), W2 (the line) |
| T6 Say it once: no echoed "You:" line, the line you answer is never a slip, no duplicate eyebrow | A-001, A-021 | B-008, B-009, B-012, B-016 | C-004, C-008 | 3/3 | W1, W3 |
| T7 The debrief answers first, one next step | A-009, A-019 | B-017 | C-012 | 3/3 | W3 |
| T8 One option looks active at a time | A-020 | | C-003 | 2/3 | W1 |

## 3. Claims checked in code

- **A-008 (the whole committee goes guarded on one miss): true.** Seats on the table read the room-wide mood, so one cold move made every seat guarded. Fixed in W1: only the seat the move answered cools.
- **B-006 (the coach strip shows the next turn's whisper during the reply): true** while the strip is on the stage. W1 takes the strip off the reply beat, which ends it.
- **B-007 (the 1× pill is dead): true** with the voice off. Speed only drove the spoken line, so it goes while the voice is off.
- **B-013 ("Enter meeting 2 with Pod" opens a second brief): true**, by design today (Strategy Room, then briefing). W2 removes the second stop.
- **A-016 (the delegated asset never shows up): partly.** It feeds a proof chip that most players never open. W2 makes the asset the huddle's one choice, and Meera says it in the meeting.

## 4. The debate: each model's boldest idea, argued

- **Grok: kill the whisper bar and the backchannel outright (A-005).** Against: interrupts and the pod's pressure are part of an enterprise deal (Round 2). Antigravity folds the strip into the pill instead (B-003). **Resolved:** the strip leaves the stage on every beat, and the backchannel stays as one pill where team notes collect. It speaks inline only on an interrupt. Grok gets the effect, Antigravity the mechanism.
- **Grok: retire the floor %, pod alignment and debt from the room (A-004).** Against: the floor is the forecast mechanic, and Round 7 kept it in ink. **Resolved:** the stage shows the anchor and its two signals. The floor and debt sit one tap away in the Deal drawer and in the debrief. Pod alignment goes.
- **Antigravity: the huddle replaces the title card too (B-001).** Against: the title card is the beat where the light changes (art direction wave B), and Grok wants the anchor on it. **Resolved:** the huddle replaces the Strategy Room and the briefing. The 1.8s title card stays and says the anchor, so the light changes on the sentence you carry in.
- **Claude: the top of the room is one line (C-006).** Antigravity keeps floor and Brief in the line (B-011), Grok keeps only leave, progress and Brief (A-023). **Resolved:** one line, the anchor and its two signal dots, with Brief and Deal one tap away. Speed goes, and hint and sound stay as icons.
- **Grok: the action gradient for primaries (A-018).** **Rejected:** the ink primary shipped in PR 241. The stale G02 doc line is still Benney's open call.

## 5. Build waves

| Wave | What | Themes |
| --- | --- | --- |
| W1 One beat, one voice | Cut "X hears" and its read beat; the coach strip leaves the stage (backchannel pill only, inline on interrupts); no echoed "You:" line; one red per miss; only the answered seat cools; no pre-selected option; the line you answer is never a slip; no duplicate eyebrow or nameplate; the speed pill goes while the voice is off | T1, T4, T6, T8, A-008, B-005, B-007 |
| W2 The huddle and the anchor | One huddle in the room's light replaces the Strategy Room and the briefing: the anchor in serif, the faces, the RVP's one line (what the last meeting left), the SE's one line, one pick (the opening play in meeting 1, the SE's asset after), Walk in. The title card says the anchor; the room's top line is the anchor and its two signals | T2, T3, T5 |
| W3 The debrief answers first | First line answers the anchor; quotes once; one primary (next meeting) and one quiet; every missing signal named; no empty "What I heard" | T7, T6 |

**Queued:** per-path wording of the opening plays (A-013, content across 87 paths), and a quiet Foley pass to replace the voice (B-018).

## 6. Scoreboard

| Model | Rows | Void | Adopted or adapted | Queued | Rejected | Adopt rate |
| --- | --- | --- | --- | --- | --- | --- |
| A Grok | 23 | 0 | 21 | 1 | 1 | 96% |
| B Antigravity | 18 | 0 | 17 | 1 | 0 | 94% |
| C Claude | 12 | 1 | 11 | 0 | 0 | 100% |

Both reads stayed in their lanes, as split. Grok gave the felt counts, the memory test ("four phrasings; nothing sticks") and the scores that disagree. Antigravity gave the exact surface inventory and the bugs that only the code shows (the leaking whisper, the dead speed pill, the second brief). Intake notes: Grok again used the surface "debrief" (normalised to `#debrief` in the intake copy), and Claude's own C-009 was voided for length.
