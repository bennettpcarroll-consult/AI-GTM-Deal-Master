# Round 14 synthesis: real deal mechanics, without the glut

Dec 14, 2026 · three reads: Gemini Tasks (A, `round-14-gemini.md`, a CRO reading the screen pack without the repo), Grok (B, `round-14-grok.md`, the deal engine with the repo, live play of meetings 1 and 2) and Claude (C, `round-14-claude.md`, sealed in project files `flywheel-r14-claude-sealed/` before either arrived). Ledger with every verdict: `docs/qa/2026-12-14-round-14-10x.md`. Cross-examination not run. The intake ran on copies: two of Grok's fields were over the word limits, and Claude's read cited code (`type: code`, not in the schema) where a pack screen of the same surface now stands beside it. The repo keeps all three reads verbatim.

Benney's brief: drill into the actual deal mechanics of every simulation for real tension in the progression; today it is "very ambiguous and abstract". His deal-economics prompt (economics schema, hidden versus stated budget, approval thresholds, evidence stages that can drop, asymmetric seats, artifacts, a deal desk) is filtered by G08 and G09: seats are scripted state, the deal desk is deterministic, artifacts are one tap, every number is simulated and labelled. His hard rule: *"resist the urge to add glut to the UX ... rigorous visual hierarchy, 'must have' info and elite cognitive load management ... native, intuitive and not cluttered."*

## 1. What all three saw

Sealed, all three found the same hole: the buyers say real numbers and the product ignores them. In the banking deal Gemma states 6,000 credit memos a month growing 15% a year, a 40% Year 1 commit, and Jisoo says "Up to one million in token commitments, I sign. Above that, the Chief Credit Officer co-sponsors and the CFO has the final sign-off." The only figure on screen, `Sim · $840k ACV`, is a layer constant times an industry multiplier that none of those lines moves; the huddle still offers an "$840k ACV payback and cap model" after the cap is named. Progress only rises: a full walkout keeps Best case and a free retry. The grades read as a quiz ("Next meeting earned. 100%", "No next step yet. 0%", a 50 to 100% floor).

## 2. Convergence matrix

| Theme | A (Gemini) | B (Grok) | C (Claude) | Count | Build |
| --- | --- | --- | --- | --- | --- |
| T1 One deal model from the buyers' own lines; one A$ Year 1 figure labelled Simulated, on the Deal card and the room top line | A-001, A-008, A-012 | B-001, B-006, B-007, B-012, B-017 | C-001, C-007 | 3/3 | W1 |
| T2 Retire the ACV floor and the percentages; a miss costs a named thing | A-004 | B-003, B-008, B-018 | C-005, C-009 | 3/3 | W1 |
| T3 One deal desk line on the debrief (approved at X, or blocked and why) | A-004 | B-003 | C-005 | 3/3 | W1 |
| T4 The huddle names what the model still lacks, not a stale price | A-009 | B-005, B-018 | C-012 | 3/3 | W1 |
| T5 Five evidence stages (Discovery, Validation, Business case, Procurement, Closed) with exit criteria; they fall back on a joiner's unanswered requirement or a walkout | A-002, A-006, A-007, A-016 | B-002, B-013, B-014 | C-002, C-008 | 3/3 | W2 |
| T6 The signing limit is deal state: Economic buyer stays partial while the commit passes the cap, and the co-signer is named | A-005, A-010 | B-010 | C-011 | 3/3 | W2 |
| T7 Something arrives between meetings: one champion note replaces "Just now" | A-003 | B-004 | C-006 | 3/3 | W3 |
| T8 Read a document: a cost sheet where you catch the bad row, replacing the payback chip | A-003 | B-015, B-020 | C-004 | 3/3 | W3 |
| T9 The redline is the order form: price, term, a discount band and a term trade, replacing the flat 15% | A-003 | B-009, B-016 | C-010 | 3/3 | W3 |
| T10 The follow-up carries the deal's numbers | | B-022 | | 1/3 | W3 (it costs one line) |
| T11 Truth fixes: walkout bars and move count, phone debrief pills | A-013, A-014 | | | 1/3 | W1 (verified bugs) |
| Singles | A-011 timelines, A-015 black CTAs | B-011 pricing parts, B-019 next meeting from the gate, B-021 vendor review | C-003 stated vs real budget | 1/3 | queued or rejected |

Nine themes are 3 of 3, so all nine are built first.

## 3. Claims checked

- **"Solid black CTAs break G02" (A-015): rejected, the guardrail text was stale.** PR 241 (Editorial Ink) made the one primary `.btn-primary`, solid ink, on purpose and deleted the gradient; `tests/rubric/design-system.test.ts` fails on `.btn-lit` or any gradient button. G02 still described the old gradient. Corrected in `docs/qa/10x/framework.md` and AGENTS.md; the live app is right.
- **Walkout shows five green bars, debrief says move 3 (A-014): true.** Pack `1440-23-room-last-beat.png` "Walked out · 5 of 5" in green; `1440-24-debrief.png` "Walked out at move 3" with three red.
- **Phone debrief overflows (A-013): true.** `390-11-debrief.png`: the move pills run off the card and "Economic buy…" truncates.
- **Best case without pain or champion (A-006): true.** `room.json forecast.best_case` is Metrics, Economic buyer, Decision criteria and Decision process; the meeting 3 debrief reads Best case with Identify pain and Champion open.
- **Walkout keeps Best case (A-007): true.** `forecastFor` and `dealBoard` never regress.
- **Economic buyer proven while the cap names the CFO (A-005, B-010): true.** The cap line proves the signal in meeting 1.
- **Landing promises dollar tiers (A-016): true.** "Four gates to a $1M+ AI close" with $100K to $1M+ bands and the old pillar names, while meeting 1 opens on $840k.
- **Every deal can be sized from its own lines (B-012): true.** All 66 scenarios carry `consumption_profile` volume, growth and a ramp line; 44 state a Year 1 share as a percent or a fraction, the other 22 describe it in words (a first group, a first season) and get an authored share.

## 4. The figures, reconciled

The two outside reads disagree on the money: Gemini A$840k Year 1 and A$2.96M TCV; Grok A$336k Year 1 and A$2.41M TCV. Both use the same price; they measure different things. Gemini's A$840k is the full forecast at today's volume. Grok's A$336k is what the buyer said they would sign: 40% of that forecast in year one, the rest on demand. A deal desk approves what is signed, and the signing limit applies to what is signed, so **the deal figure is the Year 1 commit** (Grok). The 3-year commit uses the ramp the buyer stated (Year 1 share, then the full forecast growing at the stated rate, capped at 50% a year): A$336k + A$966k + A$1.11M = A$2.41M, which is over Jisoo's one million and is exactly why the CFO must sign. The unit price is still anchored to today's layer × industry constant, now read as the full-forecast run rate, so nothing about price moves this round. Authored arc values (10 arcs) take the constant's place.

## 5. The debate

- **Claude's range is dropped.** C-001 proposed a Year 1 range that narrows as proof arrives. Grok's "not sized until the volume is proven, then one figure" carries the same tension with one number instead of two. Kept the simpler one.
- **Gemini's Deal Ticket is not a panel.** A-001 asks for a ticket line on every header. The figure appears in two places only (the Deal card meta line, the room top line) and the debrief's deal desk line; nothing else is added.
- **Gemini's Champion recovery step is not built.** A walkout drops a stage; Try again stays. The stage you lost is the cost.
- **Stage names.** Grok's "Paper" and Claude's "Procurement" for stage 4: Procurement, the word the buyer's own org chart uses.
- **Stated versus real budget (C-003, Claude's) is queued.** It needs an authored second line on 66 deals; the cap and the co-signer give the multithreading tension now.

## 6. Build waves

- **W1, one deal model.** `src/lib/deal-economics.ts`: Year 1 commit, 3-year commit, cap and co-signer from each deal's lines, on every path. One format, `A$336k Year 1 · Simulated`. Not sized until Metrics is heard ("Gemma holds the volume"). The ACV floor, `Sim ·` and the debrief percentages go; one deal desk line under the anchor answer. Huddle options name the gap. Walkout bar and move count fixed; phone debrief pills fit.
- **W2, stages that can fall back.** Five stages with exit criteria in `room.json`; a joiner's requirement unanswered, or a walkout, drops one stage; Economic buyer partial while the commit passes the cap, co-signer named on the Deal card; deal debt retired into these requirements; the landing ladder becomes the five stages.
- **W3, between meetings and on paper.** The champion's note replaces Just now; the payback chip becomes a three-row cost sheet where you catch the bad row; the redline becomes the order form with a discount band and a term trade; the follow-up carries the figure and the one unknown.

## Queued

A-011 conflicting timelines, B-011 pricing parts per seat listing, B-019 the next meeting follows the open gate, B-021 the CPS 230 vendor review at Procurement on Australian bank paths (sources to check at the source first), C-003 stated versus real budget.
