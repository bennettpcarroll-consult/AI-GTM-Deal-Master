# Round 12, Reviewer C (Claude), sealed read

Dec 14, 2026. Written before Grok's read. Paths checked: Anthropic × Banking & FSI played end to end (pack `journey/`); the pillar targets come from the four tier rubrics, which every vertical and seat shares, so the MEDDPICC findings hold on all paths except where an authored arc names its own targets.

## Verdict

The product teaches a deal but shows a curriculum. Three spines run at once (seller-role pillars, a forecast stage that moves on a share of 22 proof slots, and meetings that restart at 1 every pillar), and no screen holds the one thing a sales leader inspects: the deal's MEDDPICC board with its stage, its people and its next agreed step. Each round has polished a screen; the seams leak because each screen invents its own count.

## The spine

The deal is the spine: **stage → exit criteria → the eight signals → the committee → the mutual plan**. Pillars become the stage gates (Qualify, Prove value, Secure the path to production, Close), meetings number 1 to 12 across the deal, and the forecast stage moves when a gate's exit criteria are met, not on a percentage.

## Where deal flow is lost

Stop 11: a clean first meeting proves Metrics and Economic buyer in the buyer's words; the stage still reads Pipeline (stops 11, 12). Stop 11: Jisoo names the signing cap and the co-sponsor; no screen records who signs, so stop 19 can't say it. Stop 24: the walk-out ends with "Try again" and the deal never records that Gemma walked; the retry is a reset, not a recovery. Stop 32: the recap is a report card ("Drills 3/3, First time 2/3"), not a stage gate. Stop 33: the stage jumps to Best case at the pillar boundary with no moment that says why.

## MEDDPICC as a manager uses it

A manager proves a letter once, then tests it as the deal grows. Here Metrics is a target in all four pillars and Economic buyer in all four; Identify pain first appears in pillar 2, after Metrics was "proven" in pillar 1. Competition is a target only from pillar 2, though the rival is on the Deal page from the first screen. There is no single board of the eight; the room shows two chips, the debrief 2/2, the Deal page 6/22, the recap "6 verified".

## Said twice, said nowhere

Twice (or four times): the anchor (Deal page, huddle, title card, room header), the stage (Deal page, debrief header, debrief pulse), the cast (huddle cards, room seats, debrief row, recap row). Nowhere: who signs, the agreed next step with a date, the stage's exit criteria, the open risks, the mutual plan.

## The Frankenstein list

Meeting / drill / step; Prep / Brief / huddle; Deal memo / follow-up / call notes / buyer proof; Signals 2/2 / 6/22 / 6 verified / chips; Trust (debrief) / posture (room) / Room standing (recap); "0 of 7" progress shown in the huddle before the meeting starts.

## The smallest refactor

One deal object read by every screen: stage + exit criteria, eight signals (unknown, claimed, proven, tested), committee with roles, plan (next step, owner, date), risks. Delete the 22-slot count, the "drills" word, the recap's report card and the duplicate anchor in the room header.

## The pillar seam

The recap should be the stage-gate review: the board, what the next stage needs, and the one risk carried in. Pillar 2 meeting 1 should open on what pillar 1 left open, not a fresh anchor that asks for a number already won.

## Bets ranked

1. The deal board (one MEDDPICC board, read by every screen). 2. Pillars are stage gates with exit criteria. 3. The mutual plan grows meeting by meeting. 4. A miss carries into the deal (walk-out is a risk, recovered in the retry). 5. Proven once, tested later (later meetings test a letter, never ask it again).

## Kill a darling

The 22-slot signals count. It is a curriculum completion meter dressed as forecast hygiene; removing it frees the pulse row for the board.

## Steelman against my top bet

A board of eight letters is a form, and forms are the opposite of a conversation; learners may read it as homework. Rebuttal: show only the letters this meeting moves, the rest one tap away.

## What the other reviewer will miss

Grok will name what is missing from the screen but not that the curriculum targets themselves repeat by design, so a screen fix alone won't stop "asked again".

## Part 6B. Predicted felt failures

1. Even with one board, "Best case" will feel arbitrary unless the gate names the criterion that moved it.
2. Meetings numbered 1 to 12 will feel long unless each stage shows its own end.
3. A plan that grows but is never used by the buyer in the next meeting will read as decoration.

```json
{
  "reviewer": "C",
  "round": 12,
  "site": "https://dealmaster.tech",
  "date": "2026-12-14",
  "scorecard": [
    { "surface": "/path", "dimension": "D4", "score": 2.5, "why": "Shows Stage, Signals 6/22 and Meeting 1 of 3, none of which tells a rep what the deal needs to move.", "benchmark": "Clari deal board: stage, next step and risk on one row" },
    { "surface": "/path", "dimension": "D6", "score": 3, "why": "One action and the next meeting are clear; where the deal stands is not.", "benchmark": "Duolingo: you always know the next unit and why" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D10", "score": 4, "why": "The meeting feels like people; what they commit to vanishes when it ends.", "benchmark": "Disco Elysium: what you said is remembered" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D3", "score": 3, "why": "Debrief carries the win line and the anchor answer, then three counters that disagree with the Deal page.", "benchmark": "Stripe: one number per idea" },
    { "surface": "/recap/[tier]", "dimension": "D4", "score": 2, "why": "A report card (drills, first time) rather than a stage-gate review of the deal.", "benchmark": "Force Management deal review: exit criteria per stage" },
    { "surface": "/recap/[tier]", "dimension": "D9", "score": 3, "why": "Clean, but two purple banners and a Pillar pill read as a different kit.", "benchmark": "Linear: one kit" }
  ],
  "findings": [
    { "id": "R12-C-001", "surface": "/path", "state": "every Deal page state", "viewport": "both", "persona": "P6", "dimension": "D4", "kind": "bet",
      "title": "One deal board: the eight signals, the stage and the next agreed step in one place",
      "evidence": [{ "type": "screenshot", "ref": "1440-12-path.png" }, { "type": "screenshot", "ref": "1440-11-debrief.png" }, { "type": "screenshot", "ref": "1440-32-recap-1.png" }],
      "current": "MEDDPICC is shown as two chips in the room, 2/2 on the debrief, 6/22 on the Deal page and 6 verified on the recap. No screen shows the eight signals together.",
      "proposed": "One board of the eight signals (unknown, claimed, proven in the buyer's words), the stage and the next agreed step, on the Deal page; the room, debrief and recap show the same board's rows they touch. Removes the 22-slot count and three other counters.",
      "benchmark": "Gong and Clari deal boards: MEDDPICC fields per opportunity, one source",
      "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear",
      "bet": { "thesis": "Sales leaders inspect deals by the eight signals; a learner who sees the board every day learns the habit, not the screen.", "synergy": "Bindings at 4 bars already mark proof per signal; deal-card already reads forecast; no new data.", "trial": "Replace the Deal page pulse with the board on every path in one PR; debrief and recap read it.", "kill_metric": "Learners in A2-style checks still can't name the deal's missing signal in five seconds." },
      "code_ref": "src/lib/forecast.ts proofSlots counts (pillar, signal) pairs", "confidence": "High" },
    { "id": "R12-C-002", "surface": "/path", "state": "pillar list and the stage across pillar 1", "viewport": "both", "persona": "P3", "dimension": "D4", "kind": "bet",
      "title": "Pillars become stage gates with exit criteria",
      "evidence": [{ "type": "screenshot", "ref": "1440-05-path.png" }, { "type": "screenshot", "ref": "1440-33-path.png" }],
      "current": "Pillars are named for seller roles; the stage reads Pipeline all through pillar 1 and jumps to Best case at the pillar boundary when the share of proof slots crosses a threshold.",
      "proposed": "Each pillar is a deal stage with written exit criteria (signals that must be proven); the stage moves at the gate and the gate names what moved it. Role titles become the skill you earn, shown once on the recap.",
      "benchmark": "Salesforce opportunity stages with exit criteria; Force Management deal reviews",
      "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear",
      "bet": { "thesis": "Deal flow is stage flow; a stage that moves for a reason teaches forecast hygiene.", "synergy": "Forecast stages and pillar order already line up four to four.", "trial": "Stage gate copy in room.json, forecast stage moves on gate pass, on every path.", "kill_metric": "Players cannot say why the stage moved after the gate." },
      "code_ref": "forecastFor best_case_at / commit_at thresholds", "confidence": "High" },
    { "id": "R12-C-003", "surface": "/room/[tier]/[mode]", "state": "debrief to Deal page to next huddle", "viewport": "both", "persona": "P8", "dimension": "D10", "kind": "bet",
      "title": "The mutual plan grows meeting by meeting",
      "evidence": [{ "type": "screenshot", "ref": "1440-11-debrief.png" }, { "type": "screenshot", "ref": "1440-19-path.png" }],
      "current": "Buyers commit in their own words (who signs, six weeks for legal) and the commitment lives only in the follow-up and Just now; the next meeting does not use it.",
      "proposed": "Each meeting adds one dated line to a mutual plan (what the buyer agreed, who owns it); the next huddle opens on the plan's open line and the buyer cites it in the room. Replaces the follow-up fold and the Deal memo as separate objects.",
      "benchmark": "Mutual action plans in enterprise sales (Winning by Design, Aligned)",
      "impact": 3, "effort": "L", "scope": "every path", "guardrail": "clear",
      "bet": { "thesis": "A deal is a plan both sides keep; carrying it makes every meeting a step, not a level.", "synergy": "The won line, the anchor answer and the follow-up already hold the commitment text.", "trial": "Plan line from the won line on pillar 1 meetings, every path.", "kill_metric": "Huddle-to-room drop-off does not fall, or the plan line is never read." },
      "confidence": "Medium" },
    { "id": "R12-C-004", "surface": "/path", "state": "MEDDPICC targets across the four pillars", "viewport": "both", "persona": "P3", "dimension": "D4", "kind": "bet",
      "title": "Proven once, tested later: no signal is asked for again",
      "evidence": [{ "type": "screenshot", "ref": "1440-33-path.png" }],
      "current": "Metrics and Economic buyer are targets in all four pillars; pillar 2's first anchor asks for a number pillar 1 already won.",
      "proposed": "A proven signal is never a target again; later meetings test it (the number under pressure, the signer under a new risk) and the anchor names the test. Identify pain moves into pillar 1; Competition is targeted from pillar 1 since the rival is shown from day one.",
      "benchmark": "MEDDPICC deal reviews: validate, then pressure-test",
      "impact": 3, "effort": "L", "scope": "every path", "guardrail": "clear",
      "bet": { "thesis": "Owner's hard rule: never repeat questions. Re-proving letters is the deal-level repeat.", "synergy": "Bindings and the anchor system already exist; the change is targets and copy.", "trial": "Rewrite pillar 2 targets and anchors as tests on every path, gated by a no-repeat test.", "kill_metric": "Players still report 'asked again' at the pillar seam." },
      "confidence": "Medium" },
    { "id": "R12-C-005", "surface": "/room/[tier]/[mode]", "state": "walk-out debrief to retry", "viewport": "both", "persona": "P8", "dimension": "D10", "kind": "bet",
      "title": "A walk-out stays in the deal as a risk you recover",
      "evidence": [{ "type": "screenshot", "ref": "1440-24-debrief.png" }, { "type": "screenshot", "ref": "1440-25-huddle-1-drill-3.png" }],
      "current": "After Gemma walks out, Try again opens the same huddle as if nothing happened.",
      "proposed": "The walk-out becomes a named risk on the board; the retry huddle opens with it and the seat starts guarded; clearing it removes the risk.",
      "benchmark": "Real deals: a lost exec sponsor is a forecast risk until recovered",
      "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear",
      "bet": { "thesis": "Consequence carried is what makes a deal feel like one deal.", "synergy": "Walk-out state and posture already exist.", "trial": "Retry huddle copy plus guarded seat on every path.", "kill_metric": "Retry completion rate falls." },
      "confidence": "Medium" },
    { "id": "R12-C-006", "surface": "/room/[tier]/[mode]", "state": "room header during a meeting", "viewport": "both", "persona": "P4", "dimension": "D3", "kind": "upgrade",
      "title": "The anchor is said four times before the first move",
      "evidence": [{ "type": "screenshot", "ref": "1440-05-path.png" }, { "type": "screenshot", "ref": "1440-06-huddle-1-drill-1.png" }, { "type": "screenshot", "ref": "1440-09-room-mid.png" }],
      "current": "The same anchor sentence on the Deal page, in the huddle, on the title card and in the room header.",
      "proposed": "Keep it on the Deal page and the title card; the room header shows only the signal rows this meeting moves.",
      "benchmark": "Stripe docs: say it once", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R12-C-007", "surface": "/recap/[tier]", "state": "pillar 1 recap", "viewport": "both", "persona": "P6", "dimension": "D4", "kind": "upgrade",
      "title": "The recap is a report card, not a stage-gate review",
      "evidence": [{ "type": "screenshot", "ref": "1440-32-recap-1.png" }],
      "current": "Drills 3/3, Signals 6 verified, First time 2/3, a reps banner, a Proven pill, room standing and six quotes.",
      "proposed": "The gate review: the board, the criterion that moved the stage, the one risk carried into the next stage, Start the next stage. First time and drills go.",
      "benchmark": "Force Management stage-gate review", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R12-C-008", "surface": "/path", "state": "recap to pillar 2 Deal page", "viewport": "both", "persona": "P6", "dimension": "D6", "kind": "upgrade",
      "title": "Meetings restart at 1 every pillar",
      "evidence": [{ "type": "screenshot", "ref": "1440-33-path.png" }],
      "current": "Pillar 2 opens on 'Meeting 1 · Value Challenger' with the same committee.",
      "proposed": "Number meetings across the deal (Meeting 4 of 12), with the stage beside it.",
      "benchmark": "CRM activity timeline", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R12-C-009", "surface": "/recap/[tier]", "state": "recap and pillar list", "viewport": "both", "persona": "P4", "dimension": "D3", "kind": "upgrade",
      "title": "Meeting, drill and step are three names for one thing",
      "evidence": [{ "type": "screenshot", "ref": "1440-32-recap-1.png" }, { "type": "screenshot", "ref": "1440-30-debrief.png" }],
      "current": "'3 of 3 drills' on the recap, 'Meeting 3 of 3' in the room, '0/4' steps on the pillar.",
      "proposed": "One word, meeting, everywhere; the recap is not a step.",
      "benchmark": "Linear: one name per object", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R12-C-010", "surface": "/room/[tier]/[mode]", "state": "debrief", "viewport": "both", "persona": "P4", "dimension": "D3", "kind": "upgrade",
      "title": "Trust, posture and room standing are three readings of the same committee",
      "evidence": [{ "type": "screenshot", "ref": "1440-11-debrief.png" }, { "type": "screenshot", "ref": "1440-32-recap-1.png" }],
      "current": "Debrief pulse says Trust High; the row below says each seat's posture; the recap shows Room standing faces with no state.",
      "proposed": "One committee row, read from the board's people, with posture per seat; Trust as a separate stat goes.",
      "benchmark": "Multithreading maps in deal boards", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R12-C-011", "surface": "/room/[tier]/[mode]", "state": "debrief to Deal page", "viewport": "both", "persona": "P6", "dimension": "D6", "kind": "upgrade",
      "title": "Who signs is said by the buyer and then forgotten",
      "evidence": [{ "type": "screenshot", "ref": "1440-11-debrief.png" }, { "type": "screenshot", "ref": "1440-12-path.png" }],
      "current": "Jisoo says she signs up to one million and the CFO has final sign-off; the Deal page still lists only the veto holder and the rival.",
      "proposed": "Proven Economic buyer writes the signer and the cap into the board's people; the Deal page shows signer and veto together.",
      "benchmark": "MEDDPICC: EB named with authority and limit", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" },
    { "id": "R12-C-012", "surface": "/room/[tier]/[mode]", "state": "huddle before the meeting", "viewport": "both", "persona": "P7", "dimension": "D6", "kind": "fix",
      "title": "The huddle shows meeting progress '0 of 7' before the meeting starts",
      "evidence": [{ "type": "screenshot", "ref": "1440-06-huddle-1-drill-1.png" }],
      "current": "A progress pill reading 0 of 7 sits above the huddle.",
      "proposed": "No progress pill until you walk in.",
      "benchmark": "Apple: show state when it exists", "impact": 1, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R12-C-013", "surface": "/path", "state": "Deal page, first screen", "viewport": "both", "persona": "P6", "dimension": "D4", "kind": "upgrade",
      "title": "The rival is on screen from day one but competition is not a target until pillar 2",
      "evidence": [{ "type": "screenshot", "ref": "1440-05-path.png" }],
      "current": "'OpenAI is in the deal' on the first Deal page; no pillar 1 meeting targets Competition.",
      "proposed": "Competition is a pillar 1 signal (who else is in, build versus buy), so the rival on screen is something you act on.",
      "benchmark": "MEDDPICC: competition qualified early", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" },
    { "id": "R12-C-014", "surface": "/path", "state": "Deal page with misses due", "viewport": "both", "persona": "P5", "dimension": "D6", "kind": "upgrade",
      "title": "Reps are a separate loop from the deal",
      "evidence": [{ "type": "screenshot", "ref": "1440-32-recap-1.png" }],
      "current": "Missed moves go to 'daily reps', a separate route linked from the Deal page and a recap banner.",
      "proposed": "A missed move becomes a gap on the board, and the rep that closes it sits in the next huddle as the warm-up for that meeting.",
      "benchmark": "Duolingo: mistakes return inside the next lesson", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" },
    { "id": "R12-C-015", "surface": "/path", "state": "pillar 1 done to pillar 2 start", "viewport": "both", "persona": "P6", "dimension": "D6", "kind": "upgrade",
      "title": "The stage jumps at the boundary with no moment",
      "evidence": [{ "type": "screenshot", "ref": "1440-31-path.png" }, { "type": "screenshot", "ref": "1440-33-path.png" }],
      "current": "Pipeline through pillar 1; Best case appears on the pillar 2 Deal page with no line saying why.",
      "proposed": "The recap gate says 'Moved to Best case: Metrics, Economic buyer and Champion proven' and the Deal page carries the line once.",
      "benchmark": "Forecast call: every stage change has a reason", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R12-C-016", "surface": "/room/[tier]/[mode]", "state": "debrief right column", "viewport": "1440", "persona": "P4", "dimension": "D3", "kind": "upgrade",
      "title": "Follow-up, buyer proof, deal memo and call notes are four records of one meeting",
      "evidence": [{ "type": "screenshot", "ref": "1440-11-debrief.png" }, { "type": "screenshot", "ref": "1440-32-recap-1.png" }],
      "current": "The debrief has a follow-up and buyer proof; the recap a deal memo; the Brief call notes.",
      "proposed": "One deal record (the board plus the plan); the follow-up is its export.",
      "benchmark": "CRM: one opportunity record", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" },
    { "id": "R12-C-017", "surface": "/path", "state": "Deal page pulse", "viewport": "both", "persona": "P7", "dimension": "D10", "kind": "upgrade",
      "title": "The pulse row doesn't change after a clean meeting",
      "evidence": [{ "type": "screenshot", "ref": "1440-05-path.png" }, { "type": "screenshot", "ref": "1440-12-path.png" }],
      "current": "Stage Pipeline and Meeting 1 of 3 to 2 of 3; only the count moves.",
      "proposed": "The board rows that moved are lit once on return.",
      "benchmark": "Apple Fitness rings: what moved is lit", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "Medium" }
  ],
  "not_tested": [
    { "item": "Other verticals played end to end", "reason": "Pillar targets checked in the shared rubrics instead" },
    { "item": "Skills, Brief and Settings in the journey", "reason": "The primary action never visits them; platform shots only" }
  ]
}
```
