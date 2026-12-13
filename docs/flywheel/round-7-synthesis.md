# Round 7 synthesis: three models, one plan

Dec 13, 2026 · @Benney

Reads: Grok (A, live play, 29 rows) `round-7-grok.md`, Antigravity (B, repo and pack, 23 rows) `round-7-antigravity.md`, Claude (C, sealed before either arrived, 12 rows) `round-7-claude.md`. Intake: `pnpm qa:intake --round 7`, ledger `docs/qa/2026-12-13-round-7-10x.md` (every row has a verdict). Zero rows void. Grok wrote quotes as `text`, metrics flat and URLs as their own type; the intake now reads all three forms instead of voiding 26 rows on format, and its scorecard's "debrief" surface was read as the room's debrief.

## 1. What the three models agreed on without seeing each other

The intake clusters on surface, dimension and words, so it matched nothing across models: each wrote in its own voice. The convergence below is by theme, checked by hand against each row.

| Theme | A (Grok) | B (Antigravity) | C (Claude) | Models | License |
| --- | --- | --- | --- | --- | --- |
| T1 The deal remembers across meetings | A-001, A-025 | B-002 | C-009 | 3 | Built first, every path |
| T2 The meeting ends as a meeting (coach, listeners, plates, stat block) | A-008, A-010, A-020 | B-006, B-007, B-009 | C-002, C-003 | 3 | Built first |
| T3 One miss, one red | A-011, A-012 | B-008 | C-001 | 3 | Built first |
| T4 A share that sellers send | A-002 | B-001 | C-011 | 3 | Built boldly |
| T5 Daily pull from your own misses | A-004 | B-003 | C-010 | 3 | Built boldly |
| T6 Empty states that read as failure (Skills zeros, locked reps, unplayed "leak") | | B-015 | C-007 | 2 | Adopted |
| T7 The phone room (top bar clips, strip runs ahead of the beat) | A-015 | B-011 | | 2 | Adopted |
| T8 The path rail truncates the pillars | A-018 | B-021 | C-006 | 3 | Adopted (rung names, not my cut) |
| T9 Lamplight stops at the room's door | A-019 | B-004 | C-005 | 3 | Built boldly |
| T10 The room leaves the bottom of the frame empty | A-016 | | C-004 | 2 | Adopted |

Five of my twelve rows had a twin in both other reads. My top bet (C-009) was every model's top bet. The two other models' steelmen and mine all made the same warning about T1, so the build carries it: **memory needs a way back**. A seat you cooled opens guarded and says why, and one strong move with that seat warms it again in the first beat. Losing a meeting never drops a stage the learner cannot win back inside the next meeting.

## 2. Claims checked in code

Every row a wave builds was reproduced first. Antigravity's code pointers were right on each one checked: the Path Brief card prints `forecast.stage` (a number) where it means the label; the Deal Book keeps only signals at 3 bars, so a missed signal vanishes from call notes; the backchannel coach has no "meeting over" branch, so "Recover on the next turn" and "Keep pushing" post after the end; listener cues never check a walkout; the header signal count and quote dock read the post-move state while the table is still on the thinking beat; the Pillar 4 redline is one hard-coded clause on every path; spoken lines never pick a voice, only pitch. Grok's live claims matched the pack: a walkout's own seat reads "Guarded" beside "Gone" plates, and the phone's phase label clips under the signals pill.

## 3. Where the models disagreed, and who wins

- **Floor delta chip (A-012 says remove it).** Adapt. It is the R1 UX-04 consequence chip (the floor is a deal measure, not points), so it stays, but in ink: red belongs to one surface per miss (T3).
- **Strategy Room delegation (A-005 says cut it).** Benney's call, on a card. Only Grok filed it, and the Account Pod gate guards it. Recommended: keep it, and let T1 replace its stock "committee tightens" line with what the last meeting left.
- **Kill the path rail (C-006, mine) against fix its labels (A-018, B-021).** Two models fixed the rail rather than cut it. Rung names win; my cut is withdrawn.
- **Eleven taps to the first move (A-006).** Rejected: path first after setup is Benney's decision (PR 44, 45, G12). The "Skip the briefing lands on the path again" detail is queued.
- **First option focused on a new move set (A-022).** Rejected: R1 focused the first choice for keyboard play.

## 4. The plan, in waves

| Wave | What | Rows |
| --- | --- | --- |
| W1 Truth and coherence | The meeting ends cleanly (coach turns to the next meeting, no listener cues on a walkout, the walked seat reads Walked out, "Meeting closed" not "Drill complete"); one red per miss (posture word and verdict; coach card, ledger outline, other seats, rim and floor chip go ink); the HUD and phone strip wait for the state beat; phone top bar fits; Path Brief card says the stage; call notes keep missed signals; a failed meeting's Monday note is a recovery note; voices by cast; no hard-coded redline; path rail rung names and colour discipline; move-dot targets | T2, T3, T7, T8, B-013, B-014, B-016, B-017, B-018, B-023, A-013, A-029 |
| W2 The deal remembers | Meeting 2 and on open on what the last one left: the title card names the stake and the result, the cooled seat enters guarded and opens with one line about it, a won quote starts on the table, with the way back; the meeting closes on the ranking buyer's line; the debrief headline leads with the missing signal | T1, C-002, A-014, A-025, A-026 |
| W3 Pull and share | Due misses and today's rep on the Path; Skills hides what has no value yet; the debrief's share ("Play my meeting") on the spoiler-free challenge link; the debrief says each quote once | T4, T5, T6, B-005, B-012, A-021, A-017 |
| W4 One studio | Lamplight on the landing hero, setup and skills; the room fills the frame; hero CTA steady; phone brief faces | T9, T10, B-019, B-020, B-022 |

Queued, with reasons in the ledger: per-path wrong moves and pre-call plays (content, large), one name per role family (cast gate), speed (the known shared chunk), the dock as paper, the weekly field signal, the move-by-move duel.

## 5. Scoreboard

| Model | Rows | Void | Adopted or adapted | Queued | Rejected | Asked | Adopt rate |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A Grok | 29 | 0 | 20 | 6 | 2 | 1 | 90% |
| B Antigravity | 23 | 0 | 23 | 0 | 0 | 0 | 100% |
| C Claude | 12 | 0 | 10 | 2 | 0 | 0 | 100% |

Lanes held. Grok found what only play shows (the opening line shared across layers, identical distractors, the hero's promise broken by small talk, the failed-meeting email). Antigravity found what only the code shows (seven state bugs with exact pointers). Claude's read added the meeting's ending as a scene and the platform frame. Next round's brief should ask Grok for the schema's exact evidence keys, and keep Antigravity's code pointers in `code_ref`, as it did.
