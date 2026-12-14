# Round 12 synthesis: one deal, end to end

Dec 14, 2026 · two sealed reads: Grok (A, `round-12-grok.md`) and Claude (C, `round-12-claude.md`, sealed in project files `flywheel-r12-claude-sealed/` before Grok's arrived). Ledger with every verdict: `docs/qa/2026-12-14-round-12-10x.md`. Cross-examination not run. Eight rows were over the schema's word limits (three of Grok's, five of Claude's); the intake ran on copies with those fields shortened, meaning unchanged, and the files here are verbatim.

Benney's brief: the platform still feels disjointed and overloaded. Go below aesthetics to the deal flow lost in the UI, anchored in how enterprise deals really close and in MEDDPICC; find the friction, the confusion and the Frankenstein composition. His call on the pillar question (Dec 14): *"we don't need to dogmatically stick to tired/dated old frameworks. it needs to be crisp, clear and deeply anchored in the true journey of closing enterprise deals - not some artificial four stage plan."* The no-repeat rule stands.

## 1. What both saw

Both reviewers, sealed, landed on the same sentence: the room sells a real deal and the screens around it count a curriculum. Grok's five-second test at every stop found the stage, never the economic buyer, the champion or the agreed next step. Claude's inventory found three progressions (seller-role pillars, a forecast stage on a share of 22 proof slots, meetings that restart at 1) and four signal counts (chips, 2/2, 6/22, 6 verified) for eight signals.

## 2. Convergence matrix

| Theme | A (Grok) | C (Claude) | Count | Build |
| --- | --- | --- | --- | --- |
| T1 One MEDDPICC deal board replaces every signal count; each quote said once, on its row | A-001, A-013, A-016, A-018 | C-001, C-010, C-016, C-017 | 2/2 | W1 |
| T2 The stage moves on named evidence and says why | A-005, A-003 | C-002, C-015 | 2/2 | W1 |
| T3 One deal, one progression: meetings numbered across the deal, the pillar frame goes, the boundary is a deal review not a report card | A-003, A-014, A-016, A-017, A-021, A-023 | C-002, C-007, C-008, C-009 | 2/2 | W2 |
| T4 Never asked twice: a proven signal is tested later, never re-asked; any signal the buyer says counts | A-004, A-006, A-008, A-017 | C-004, C-013 | 2/2 | W3 (board credit in W1) |
| T5 The buyer's agreed next step is the deal's plan, in their words | A-002, A-022, A-009 | C-003, C-011 | 2/2 | W3 |
| T6 The committee carries: stances, who signs, who walked | A-010, A-011, A-012 | C-005, C-010, C-011 | 2/2 | queued after W3 |
| T7 The room header says it once: the meeting's two board rows, no fourth anchor, no phase counter that disagrees | A-015, A-020 | C-006, C-012 | 2/2 | W2 |
| T8 The rival enters the deal when a buyer names it | A-007 | C-013 | 2/2 | queued (needs authored room lines on every path) |
| Singles | A-019 returner lands on the Deal page's Resume; A-024 phone debrief; C-014 reps inside the next huddle | | 1/2 | A-019 W2; rest queued |

Seven themes are 2 of 2. Under the README's two-reviewer rule, those are built first.

## 3. Claims checked in code

- **Stage stays Pipeline through pillar 1 (A-005, C-002): true by rule.** Best case needs 25% of 22 (pillar, signal) slots, which is all six of pillar 1's; nothing names a criterion.
- **Signals spoken outside a meeting's targets don't count (A-008): true for the forecast.** The simulator binds any signal the buyer states, but the forecast counts only (pillar, target) pairs, so pain said in meeting 1 is invisible until pillar 2.
- **Metrics and Economic buyer targeted in every pillar (A-004, C-004): true** in all four tier rubrics, which every vertical and seat shares.
- **The Friday signature (A-009): true.** The price pushback is one generic line ("push this through Friday") on every path, whatever process the buyer proved.
- **The follow-up's next step is a joiner label (A-022): true.** It is built from who joins next, not from anything the buyer agreed.
- **"Tuesday afternoon" (A-002):** the line is a generic interrupt answer, not a structured commitment, so a plan cannot be built from it alone. The plan is built from what is structured: the buyer's verbatim proof on Decision process, Paper process and Economic buyer is the path to signature (Grok's own steelman: authoring dated steps for 12 rooms × every path is the cost; this avoids it).

## 4. The debate

- **Grok: the recap screen goes (kill a darling).** Benney's call lifts G14's pillar frame. **Adapted:** the report card goes (drills, first time, quote list). The moment between phases stays as a deal review, the real practice a first-line manager runs, showing the board, what moved the stage and the one risk carried forward.
- **Claude: pillars become four named stages.** Benney rejected another artificial four-stage plan. **Adapted:** the learner sees one deal: meetings numbered 1 to 12 by what happens in them, the forecast category (the CRM words every AE uses) moving on named evidence, and the board. No pillar headings, no seller-role titles on the deal; role titles live on Skills.
- **Grok: a mutual plan with owners and days from the buyer's words (top bet).** **Adapted** as above: the plan rows come from the proof already structured; the follow-up's next step says the buyer's own line.
- **Claude: a walk-out stays as a risk (C-005).** **Queued** with T6; it needs the committee to carry first.

## 5. Build waves

| Wave | What | Themes |
| --- | --- | --- |
| W1 One deal board | `deal-board.ts`: the eight signals across every meeting (unknown, heard, proven), the buyer's latest words and who said them; the stage moves on named exit criteria and carries the reason. The Deal page's Signals count and the debrief's Trust and Signals tiles and Buyer proof read the board; the recap's counters become the board. | T1, T2, T4 (credit) |
| W2 One deal | The Deal page lists the deal's meetings 1 to 12 in one run with the deal reviews between them; pillar cards, role titles and per-pillar counts leave the deal. One word per thing (meeting, huddle). The room header shows the board rows, not a fourth anchor or a phase counter. A returner's landing action is Resume. | T3, T7, A-019 |
| W3 Never asked twice, and the buyer's next step | The huddle never offers a plan for a proven signal; later meetings' anchors test what is proven. The follow-up's next step and the price pushback use what the buyer proved. | T4, T5 |

Queued: T6 committee carries (stances, who signs, walk-out risk), T8 the rival in the room, A-024 phone debrief, C-014 reps in the huddle.
