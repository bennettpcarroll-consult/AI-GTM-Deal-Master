# Round 14, Reviewer C (Claude), sealed read

Written Dec 14, 2026 before either outside read. Paths checked: all 87 in `allPaths` for the money label and stage rules; Foundation Models × Banking (base and Anthropic) line by line.

## Narrative

**Verdict.** The deal already has its numbers; it just never adds them up. The buyer states volume, growth, a year-one commit share, a signing limit and a cost of inaction, while the screen shows a "Sim · $840k ACV" built from a layer constant and an ACV floor that only falls. Tension is missing because nothing is unknown: the deal value is given, not found, and the stage can only rise.

**The deal's economics.** One small model per deal, authored as data next to the scenario and computed by one pure function: volume and growth, the year-one commit share, the price band (from the company's pricing in plays.json), services, term (36 months), ramp. From those: Year 1 ACV and 3-year TCV. Plus the money map: the stated budget (what the champion says), the real budget and its source line, and two signing limits (who signs up to what, who signs above). Everything simulated and labelled once. Leave out CapEx/OpEx and discount maths as separate fields: they ride in the budget source and the pushback.

**The one number.** Year 1 as a range that narrows: "A$0.6M to 1.4M, unconfirmed" before the economic buyer speaks, one figure once volume, commit and price are proven, "confirmed" only when the signer above the limit is named. It lives in the Deal card's meta line and the room's top line, replacing the ACV label and the floor.

**The stages.** Five: Discovery, Validation, Business case, Procurement, Closed. Exit criteria are signals plus economics fields (Business case needs Metrics, Economic buyer and a confirmed Year 1; Procurement needs Paper process and the signer above the limit). The stage can drop one step when a joiner's blocker is not answered in that meeting.

**Tension.** Each meeting has one unknown on the line, named by the huddle: the real budget, the second signer, the clause. A miss leaves it unknown and the range wide; a blocker missed costs a stage.

**Who knows what.** The champion holds the stated budget and the workflow, the economic buyer the real budget and the limit, the evaluator the volume and price benchmark, procurement the term and clause. The lines already exist; move each number to the seat that would know it, so the stated budget can be wrong.

**Documents and messages.** Reuse what is built. Catch the line becomes "catch the row": a short cost sheet in the business-case meeting, tap the line that breaks the case. The redline beat stays for procurement. One message between meetings: the champion's note in the huddle replaces the RVP's line when there is news (rival price cut, budget moved).

**The deal desk.** The debrief's first line after the anchor answer: "Deal desk: Year 1 A$1.1M holds" or "Blocked: no signer above A$1M". One line, no panel.

**What leaves.** The ACV floor, deal debt as a separate system, "Sim ·" on every screen, the Pipeline/Best case/Commit words, the percentage on Hold the line.

**The smallest version.** The range on every path in meeting 1, narrowed by the economic buyer's proof, from numbers the lines already state.

**Bets ranked.** 1 the number is found, not given; 2 a deal can slip; 3 the champion's number is wrong; 4 catch the row.

**Kill a darling.** The ACV floor: a percentage that only falls teaches fear of mistakes, not how deals are sized.

**Steelman against my top bet.** A range is still abstract; sellers need to watch the number move for a reason they caused. If the narrowing feels automatic, it is a progress bar in dollars. Mitigation: it narrows only on a named buyer line, and the debrief quotes it.

**What the other reviewers will miss.** Gemini: that the numbers already exist in the dialogue, so it will design a new model instead of wiring the old one. Grok: the felt cost of a number on screen; it will surface every field.

## Part 6B. Predicted felt failures

1. The range narrows but the seller cannot say why; the quote that moved it is not shown beside it.
2. A stage drop on a joiner feels unfair when the joiner's blocker was never foreshadowed in the huddle.
3. Labelled-simulated numbers read as fake if the account's own lines disagree with the computed Year 1.

```json
{
  "reviewer": "C",
  "round": 14,
  "site": "https://dealmaster.tech",
  "date": "2026-12-14",
  "scorecard": [
    { "surface": "/path", "dimension": "D4", "score": 2, "why": "Stage and signals but no money; the deal's size never appears on the deal page.", "benchmark": "Clari deal inspection: amount, close date, stage, next step" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D10", "score": 2, "why": "Nothing is unknown: the ACV is given and only falls on mistakes.", "benchmark": "Papers, Please: every document can hide the thing that costs you" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D6", "score": 3, "why": "Meetings carry over signals, but no number or blocker carries between them.", "benchmark": "Mass Effect: consequences arrive in a later scene" }
  ],
  "findings": [
    { "id": "R14-C-001", "surface": "/room/[tier]/[mode]", "state": "room top line, every meeting", "viewport": "both", "persona": "P6", "dimension": "D4", "kind": "bet", "title": "The deal value is found, not given", "evidence": [{ "type": "code", "ref": "deriveDealValueLabel: layer base × industry multiplier" }], "current": "Sim · $840k ACV from a layer constant; the buyer's own volume, commit and limit never change it.", "proposed": "Year 1 shows as a range from the deal's economics and narrows only on buyer proof of volume, commit and price. Removes the Sim label and the floor.", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": { "thesis": "Sizing the deal is the job; a number you uncover is tension you feel.", "synergy": "Reads numbers the scenario lines already state; binds to existing signal proof.", "trial": "Range on every path, narrowing on Metrics and Economic buyer proof.", "kill_metric": "Sellers cannot name the Year 1 after meeting 3 more often than today." }, "code_ref": "src/lib/anti-quiz.ts deriveDealValueLabel, deriveLiveFloorPct", "confidence": "High" },
    { "id": "R14-C-002", "surface": "/path", "state": "Deal card, after a meeting with a joiner", "viewport": "both", "persona": "P6", "dimension": "D4", "kind": "bet", "title": "A deal can slip a stage", "evidence": [{ "type": "code", "ref": "forecast.ts: stage only rises" }], "current": "A proven signal stays proven and the stage never drops; a late blocker is a red line and a lower floor.", "proposed": "An unanswered blocker from a joiner drops the stage one step, said in one line on the Deal card. Removes deal debt as a separate system.", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": { "thesis": "Real deals slip; a stage you can lose is a stage you defend.", "synergy": "Joiners and interrupts already exist per meeting.", "trial": "Drop on the interrupt beat miss, every path.", "kill_metric": "Retry rate after a slip does not rise." }, "code_ref": "src/lib/forecast.ts, src/lib/deal-debt.ts", "confidence": "Medium" },
    { "id": "R14-C-003", "surface": "/room/[tier]/[mode]", "state": "meeting 1 champion line to meeting 2 economic buyer", "viewport": "both", "persona": "P3", "dimension": "D10", "kind": "bet", "title": "The champion's budget is wrong", "evidence": [{ "type": "code", "ref": "scenario lines: one deal file, any seat states any number" }], "current": "Any seat can state any number; the signing limit comes from whoever the beat assigns.", "proposed": "Each number belongs to the seat that would know it; the champion states a lower anchor that the economic buyer later corrects.", "impact": 3, "effort": "L", "scope": "every path", "guardrail": "clear", "bet": { "thesis": "Multithreading only matters when one thread is wrong.", "synergy": "Reassigns existing reveal lines; no new interaction.", "trial": "Stated vs real budget on every base deal.", "kill_metric": "Economic buyer pins are not passed more often." }, "confidence": "Medium" },
    { "id": "R14-C-004", "surface": "/room/[tier]/[mode]", "state": "business case meeting", "viewport": "both", "persona": "P8", "dimension": "D10", "kind": "bet", "title": "Catch the row on a cost sheet", "evidence": [{ "type": "code", "ref": "interrupt catch mechanic, tactile-beats" }], "current": "Catch the line works on spoken sentences only; no document is ever read.", "proposed": "One short cost sheet in the business-case meeting; tap the row that breaks the case. Reuses catch, adds no panel.", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": { "thesis": "Reading a number critically is the deal-desk skill.", "synergy": "Same interaction as Catch the line.", "trial": "One sheet per path from its economics.", "kill_metric": "Catch accuracy on sheets is random." }, "confidence": "Medium" },
    { "id": "R14-C-005", "surface": "/room/[tier]/[mode]", "state": "debrief first lines", "viewport": "both", "persona": "P6", "dimension": "D4", "kind": "fix", "title": "Deal desk line on the debrief", "evidence": [{ "type": "screenshot", "ref": "journey debrief shots" }], "current": "The debrief names signals and stage, never size, terms or signer.", "proposed": "One line under the anchor answer: holds at Year 1 X, or blocked with the reason. No panel.", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R14-C-006", "surface": "/room/[tier]/[mode]", "state": "huddle, between meetings", "viewport": "both", "persona": "P8", "dimension": "D6", "kind": "fix", "title": "The champion's message between meetings", "evidence": [{ "type": "screenshot", "ref": "journey huddle shots" }], "current": "Nothing happens between meetings; the huddle repeats the team's view.", "proposed": "When there is news (rival price cut, budget moved), the champion's note replaces the RVP line in the huddle.", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" },
    { "id": "R14-C-007", "surface": "/path", "state": "Deal card meta line", "viewport": "both", "persona": "P5", "dimension": "D3", "kind": "fix", "title": "One money line on the Deal card", "evidence": [{ "type": "screenshot", "ref": "deal-1440" }], "current": "The Deal page shows no money; the ACV lives only in the room.", "proposed": "Meta line carries Year 1 (range or figure) and the signer still needed. Nothing else added.", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R14-C-008", "surface": "/path", "state": "stage words", "viewport": "both", "persona": "P6", "dimension": "D4", "kind": "fix", "title": "Stages named for the buying journey", "evidence": [{ "type": "code", "ref": "room.json forecast" }], "current": "Pipeline, Best case, Commit, Closed won: forecast words, not where the buyer is.", "proposed": "Discovery, Validation, Business case, Procurement, Closed, each with evidence exit criteria.", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" },
    { "id": "R14-C-009", "surface": "/room/[tier]/[mode]", "state": "room top line", "viewport": "both", "persona": "P5", "dimension": "D3", "kind": "fix", "title": "Kill the ACV floor percentage", "evidence": [{ "type": "code", "ref": "deriveLiveFloorPct" }], "current": "A 50 to 100% floor that only falls on weak and trap moves.", "proposed": "Delete; the range carries the cost of a miss.", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R14-C-010", "surface": "/room/[tier]/[mode]", "state": "Hold the line pushback", "viewport": "both", "persona": "P3", "dimension": "D10", "kind": "fix", "title": "Concessions against a discount band", "evidence": [{ "type": "code", "ref": "PushbackBeat acvConcessionPct" }], "current": "Conceding costs a flat 15% with no reference to what the deal desk allows.", "proposed": "A concession inside the band holds Year 1; outside it needs a signer and shows on the deal desk line.", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" },
    { "id": "R14-C-011", "surface": "/room/[tier]/[mode]", "state": "economic buyer pin to Deal card", "viewport": "both", "persona": "P6", "dimension": "D6", "kind": "fix", "title": "Signing limit becomes deal state", "evidence": [{ "type": "code", "ref": "banking line: up to one million I sign" }], "current": "The limit is said and earns a signal, then vanishes.", "proposed": "The limit and the signer above it are stored and named on the Deal card until met.", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R14-C-012", "surface": "/room/[tier]/[mode]", "state": "huddle to meeting", "viewport": "both", "persona": "P8", "dimension": "D3", "kind": "fix", "title": "Huddle names the one unknown", "evidence": [{ "type": "screenshot", "ref": "journey huddle" }], "current": "The huddle anchor names signals, not what is at stake in money or paper.", "proposed": "The anchor names the one unknown on the line this meeting.", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "Medium" }
  ],
  "not_tested": [{ "item": "Authored arcs beyond the Mistral banking arc", "reason": "Sealed read time-boxed" }]
}
```
