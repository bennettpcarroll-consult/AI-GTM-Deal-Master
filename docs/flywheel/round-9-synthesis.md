# Round 9 synthesis: one thread

Dec 13, 2026 · three sealed reads: Grok (A, `round-9-grok.md`), Antigravity (B, `round-9-antigravity.md`), Claude (C, `round-9-claude.md`). Ledger with every verdict: `docs/qa/2026-12-13-round-9-10x.md`.

Benney's brief: there is a disconnect between the path, the brief and the pre-room. The player has to toggle between tabs to work out the position, the short-term priority and the next step. He asked for one thread through the platform, without "Add an industry" on the path and without the duplicate check-mark rail on the left, anchored on the Round 8 room mechanics.

## 1. What all three saw

The reads were sealed and still converged on the same fact. The meeting is one thread (huddle, anchor, room, debrief), but the deal around it isn't. Grok took 8 tab switches and 4 searches to get from a cold start to meeting 2. Antigravity counted every pillar printed three times on `/path` and three different denominators (2/5, 2/8, 2/22). Claude found four "why" surfaces plus the anchor, none pointing to the others. The position (the Pitch narrative) never reaches the place where the player acts. The veto's reason and the rival's pivot never reach the huddle. All three said the market briefing stands between setup and the first meeting without teaching anything about this deal.

## 2. Convergence matrix

| Theme | A | B | C | Count | Build |
| --- | --- | --- | --- | --- | --- |
| T1 One deal page: Path and Brief merge; position first; nav becomes Deal · Skills · Settings | A-001, A-005 | B-001, B-010, B-012, B-016 | C-003, C-007, C-009, C-012 | 3/3 | W2 |
| T2 Subtract the hub duplicates: left rail, Add an industry, Deal canvas, second Pipeline, trophy plaque, Brief card, stacked headlines | A-011, A-017 | B-005, B-006, B-007, B-008, B-015, B-017 | C-001, C-002, C-006, C-011 | 3/3 | W1, first |
| T3 The next meeting is named by its anchor, and the deal card remembers the last one | A-003, A-010, A-014, A-015 | B-004, B-014 | C-004, C-010 | 3/3 | W2 |
| T4 The huddle speaks the brief: position, the veto's reason, the rival's pivot | A-002, A-007 | B-002, B-009 | C-005 | 3/3 | W3 |
| T5 No market briefing gate: meeting 1 is the first step | A-004 | B-003 | C-008 | 3/3 | W2 |
| T6 Truth in the huddle and the debrief: no ticked default, one number, no broken promise, no off-account proof, no kicker or rules boilerplate | A-008, A-009, A-012, A-013, A-016, A-022, A-023 | B-013 | | 2/3 | W1 |

**Guardrail.** T1 crosses G12 ("hubs are AppShell with four tabs: Path, Brief, Skills, Settings"). A and B both flagged it as a challenge, and all three filed it. Benney's brief ("one singular thread... not having to toggle and tab shift between multiple fronts") is his yes, in the same way his Round 8 brief was the yes for merging the Strategy Room. Nothing is deleted. The Brief pages stay one tap from the deal page and light the Deal tab, so "the Brief is open from day one and nothing gates reading" still holds. G12 is updated in the W2 PR to read three tabs.

## 3. Claims checked in code

- **B-009 (bespoke arcs have no veto reason): true.** `dealBrief` sets `veto.reason` to null whenever the path plays a company's own arc. W3 gives every arc its reason, with a gate.
- **A-013 (the huddle pick arrives ticked): true.** `selectedPlayId` defaults to the first play, so Walk in works without a choice. W1 starts with nothing picked.
- **A-009 (86% floor, then 63%): true.** The meeting-closed frame prints the live floor, and the debrief prints the score. W1 shows the anchor verdict on the closed frame.
- **A-008 ("Self-Hosted Model Risk Brief" for OpenAI): true.** `deriveDelegationOptions` uses one fixed asset title for every path. W1 makes the title neutral to the layer and the industry.
- **A-016 (a promised CISO never joins): not as filed.** `engagement.test` plays every path and the seat the debrief names does speak in that meeting. The huddle's face strip shows only who opens, so the joiner looks missing. Queued: show the joiner in the huddle.
- **A-002 (the rival never speaks in the room): true** for Pillar 1. The rival beat inside every meeting means new turns on 87 paths, so it is queued. W3 gives the pivot to the SE in the huddle.

## 4. The debate: each model's boldest idea, argued

- **Grok: delete the Brief tab and its three sub-tabs (A-001).** Steelman against (all three wrote one): senior sellers study the brief in depth before real calls (PR 198). **Resolved:** the tab goes and the pages stay. The deal page carries what a rep needs before the next meeting, and a "Full brief" link opens Account, Pitch and Rivals as reference.
- **Antigravity: Continue on a passed debrief goes straight into the next huddle (B-014).** Against: the PR 45 progress beat (every finished step returns to the path and animates) is a Benney decision, and Claude wants the deal page to answer the anchor (C-010). **Resolved:** keep the return. The deal card now shows the answered anchor and the next one, and its one action opens the next huddle, one tap.
- **Claude: two tabs, Deal and Skills, with Settings under the profile (C-007).** Antigravity keeps Settings as a third tab (B-001). **Resolved:** three tabs. Moving Settings saves nothing a player feels, and a profile menu is a new surface.
- **Grok: the title card carries the position (A-018).** Against: the Round 8 rule of one sentence per beat. **Queued** until T1 lands. The position then lives on the deal page and in the RVP's huddle line, which may be enough.
- **Grok: the gradient primary (A-020).** **Rejected.** The ink primary shipped in PR 241, and the gradient was rejected in Round 8 (A-018). The stale G02 doc line is still Benney's call.

## 5. Build waves

| Wave | What | Themes |
| --- | --- | --- |
| W1 Subtract and tell the truth | The hub's left rail goes on every hub (forecast and streak move into the desktop header); Add an industry, Deal canvas, the second Pipeline and the trophy plaque leave the path. The huddle starts with nothing picked, drops the kicker, and on a phone pins only Walk in. The closed frame counts signals, not the floor. The SE's asset names work on every path | T2, T6 |
| W2 One deal page | Nav: Deal · Skills · Settings. `/path` opens on the deal card: the position (Pitch narrative) in serif, then the next meeting (its anchor, the faces with the veto marked, the rival and its pivot, what the last meeting left), then one action, "Prep meeting N". A due rep sits under it as one line, and pillars fold below. The market briefing and the big idea leave the path and become reference. The Brief card goes, Brief pages light the Deal tab, and Practice in deal goes to the next meeting | T1, T3, T5 |
| W3 The huddle speaks the brief | The RVP gives the position and why the veto holder can stop it; the SE gives the rival's pivot and asks the one question. Every arc has a veto reason, with a gate | T4 |

**Queued:** an on-topic field signal per account (A-012); the joiner shown in the huddle (A-016); a rival beat inside each meeting (A-002, new turns on 87 paths); per-path pivots written against each veto reason (A-006); the title card carries the position (A-018); Skills forensics (A-019); holding the path frame on return (A-021); the Brief Account veto shown twice (B-011).

## 6. Scoreboard

| Model | Rows | Void | Adopted or adapted | Queued | Rejected | Adopt rate |
| --- | --- | --- | --- | --- | --- | --- |
| A Grok | 23 | 0 | 18 | 4 | 1 | 96% |
| B Antigravity | 17 | 0 | 16 | 1 | 0 | 100% |
| C Claude | 12 | 0 | 12 | 0 | 0 | 100% |

Both reads stayed in their lanes. Grok gave the felt counts (8 tab switches, the priority test at 1, 2 and 1 out of 3) and the bugs a player hits (the ticked pick, two numbers, the promised CISO, banking words on insurance). Antigravity gave the exact inventory (pillars printed three times, three denominators) and the data gap only code shows (no veto reason on 10 arcs). Intake note: Grok's `challenge_case` came as an object. It was flattened to a string in the intake copy (the schema wants a string), so A-001 is counted rather than voided.
