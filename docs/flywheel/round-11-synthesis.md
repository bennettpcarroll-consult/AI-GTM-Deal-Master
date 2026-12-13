# Round 11 synthesis: a conversation, not a quiz

Dec 13, 2026 · three sealed reads: Grok (A, `round-11-grok.md`, screens in project files `flywheel-r11/grok-screens/`), Antigravity (B, `round-11-antigravity.md`), Claude (C, `round-11-claude.md`). Ledger with every verdict: `docs/qa/2026-12-13-round-11-10x.md`. The cross-examination step was not run.

Benney's brief, P0: when you answer in the room, your line flashes for about a second, then the room jumps to the next topic, so it feels like a quiz. He wants a conversation with natural timing, cadence and flow. Second: the debrief should leave you with the so what (the key win), and the Deal page should say "you just finished that meeting; here's the next one". The type hierarchy needs another fine-tooth comb. The binding theme is how well the experiences join up.

## 1. What all three saw

Each reviewer measured the turn independently and found the same thing:

| Moment after the tap | Grok (stopwatch) | Antigravity (87-path audit) | Claude (film) |
| --- | --- | --- | --- |
| Your line on screen | 362 to 544ms | 393 to 563ms | about 0.5s |
| Reading time a reply gets | 1.05 to 1.66s for 15 to 18 words (needs about 4s) | capped: 90.1% of turns hit the 3.5s turn cap | 0.4s + 30ms a word, max 1.2s |
| After the reply | "Strong." and Continue | an empty 0.5 to 0.9s beat, then the verdict and Continue | the verdict and Continue |
| After Continue | the next question and options in 51ms | 57ms, skipping the setup pause | under 0.2s |

The quiz comes from four things: your words vanish, the reply is cut short, every move ends in a grade and a button, and the next question teleports in with its options. On the other side of the room, the debrief leads with a score, not the buyer's words. The Deal page after a meeting looks the same as on day 1.

## 2. Convergence matrix

| Theme | A | B | C | Count | Build |
| --- | --- | --- | --- | --- | --- |
| T1 Your line stays on the table above the reply | A-002, A-007 | B-001 | C-001 | 3/3 | W1 |
| T2 Reading pace sets each line; the 3.5s turn cap and the empty read beat go | A-006 | B-001, B-005, B-007 | C-002 | 3/3 | W1 |
| T3 No verdict word and no Continue after a strong move | A-001, A-005, A-020 | B-001, B-012 | C-003 | 3/3 | W1 |
| T4 The next speaker enters before the options: no hard cut | A-008, A-009 | B-002, B-009, B-010, B-011 | C-010 | 3/3 | W1 |
| T5 A miss lands in the room first, then the lesson; every reply line plays | A-010 | B-006, B-008 | C-004 | 3/3 | W1 |
| T6 The debrief leads with the buyer line you won; the rest folds | A-003, A-017, A-018 | B-003, B-013, B-014 | C-007, C-008 | 3/3 | W3 |
| T7 Just now: the Deal card picks up where the meeting ended, anchor first | A-004, A-016 | B-004, B-016, B-017, B-020 | C-005, C-009 | 3/3 | W3 |
| T8 The seams tell the truth: still open, who joins, one face per joiner, counts that agree, a clean title card | A-012, A-013, A-014, A-015, A-019 | B-015, B-018 | | 2/3 | W2 |

Seven themes are 3/3. That licenses the boldest change the room has had: the turn's timing grammar is rewritten, and Continue goes from strong moves.

## 3. Claims checked in code

- **B-018, A-014, the huddle says verified signals are still open: true.** The RVP's "Still open from last time" read every signal in the last session's bindings, not just the ones that meeting targeted, so a clean pass still named the next meeting's targets as open.
- **B-006, a walkout drops the trap reply: true.** The table showed only the last reply turn, so on a walkout the player never saw the line that broke trust.
- **B-002, Continue skips the setup line: true.** The next question arrives as a setup turn. It never showed during the reaction, and after Continue the options were already live.
- **B-005, an empty read beat: true.** The read beat held 700ms for the paraphrase card retired in Round 8; on a strong move nothing changed on screen.
- **A-015, "joins" for someone already at the table: true.** "Joins" compared speakers, not seats, so a seat who sat silent in one meeting "joined" the next.
- **A-016, Stage reads Pipeline after two perfect meetings: correct by rule.** Four of 22 proof slots is under the Best case line (25%). The fault is that the card says nothing about what moved, which T7 fixes.
- **The two G-flags on intake are false matches:** "timer" in A-006 (no clock is shown) and "ring" in C-006 (a focus ring).

## 4. The debate: each model's boldest idea, argued

- **Grok: no Continue anywhere, and no lesson in the room (A-001, A-010).** Steelman, from Grok itself: Continue is the player's breath, and auto-advance punishes slow readers. B and C keep Continue on a miss, because the miss is where the lesson is read. **Resolved:** a strong move flows on by itself at reading pace, and any key or tap hurries it. A miss holds the cool reply, then the one-line lesson and Continue. The floor chip leaves the dock for the Deal drawer.
- **Antigravity: same-speaker follow-ups open automatically, and the player taps only on topic switches (B-001).** **Adapted:** every strong move flows. The entrance beat gives the new speaker the floor for their reading time before the options rise, so a topic switch is never a teleport.
- **Antigravity: the title card drops the anchor (B-019).** **Rejected.** The title card carrying the anchor is the signature moment kept in Rounds 8 and 10. Grok's double-exposure fix (A-012) goes in instead.
- **Grok: a repair move after a miss (A-011).** **Queued.** It needs authored copy on every path, and it must not repeat the beat (G14). Antigravity's whiplash prediction (a guarded buyer handing straight to an unrelated topic) is the reason to come back to it.
- **Claude: the chair says the phase change out loud (C-010).** **Adapted.** The phase shows with the entrance now; the spoken bridge needs copy and is queued with B-011.

## 5. Build waves

| Wave | What | Themes |
| --- | --- | --- |
| W1 The exchange | **Pace:** each line holds for its reading time: about 220ms a word over a base, with a per-line cap. The listening pause is about 650ms, and a two-speaker reply plays line by line. The 3.5s turn cap and the empty read beat go. **Your line** stays on the table above the reply, receded. **Strong move:** no verdict word and no Continue. The posture shift, the listener cues and the signal tick are the result, then the room moves on. **Entrance:** the next speaker's line takes the table for its reading time before the options rise; a new voice is named. **Miss:** the cool reply holds, then the lesson and Continue; the floor chip leaves the dock; a walkout plays the trap reply first. **Catch the line** holds its verdict. **The closing beat** drops the verdict word. **One ring** on the moves. | T1 to T5 |
| W2 The seams tell the truth | "Still open" names only the last meeting's own open targets. "Joins" means the person was not seated before, and the joiner keeps one face and name from the debrief to the huddle. The weak debrief's counts agree. The title card stops showing the room through it. | T8 |
| W3 So what, and Just now | **Debrief:** leads with the buyer line you won and who said it, then the anchor answer. The score drops from a 64px stat to a small line. The follow-up folds behind Copy for Monday, and skills become one line. One row of faces, with only the seat that moved drawn large. **Deal card:** one descending order: meeting N and who joins, the anchor as the one title, a Just now line (the buyer line you won, who moved), then the action. The pulse sits below it, and the position line moves to Market. The right column says who joins next and who cooled. The return beat lands on the card. | T6, T7 |

**Gate changes, on Benney's brief.** The brief puts the room's timing at P0 and names the flash and the jump. The Round 11 task opened the 3.5s cap, one line on the table, the verdict word and Continue after every move. All three reviewers converged on changing them. The reveal and attention gates that pinned those choices are rewritten in W1 to pin the new grammar. Every other gate stays as it is.

**Queued:** a repair move after a miss (A-011); a spoken bridge at phase changes and for seller-led turns (B-011, C-010); listener cues for rep and interrupt skills (B-009); dropping the prep asset already brought (A-021); a company-specific opening line (A-022); the cross-examination step.

## 6. Scoreboard

| Model | Rows | Void | Adopted or adapted | Queued | Rejected | Adopt rate |
| --- | --- | --- | --- | --- | --- | --- |
| A Grok | 22 | 0 | 19 | 3 | 0 | 100% |
| B Antigravity | 20 | 0 | 19 | 0 | 1 | 95% |
| C Claude | 10 | 0 | 10 | 0 | 0 | 100% |

Claude's C-005 was over the 45-word limit on first intake. It was shortened in the repo copy, and the sealed original is unchanged in project files.
