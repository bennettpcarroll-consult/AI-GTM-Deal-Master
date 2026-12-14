# Round 13, Reviewer C (Claude), sealed

Read on `main` after PR 294 (Dec 14). Paths checked: Anthropic × Banking & FSI (journey and mid-deal shots), plus the content files for all 5 layers, 12 industries and 37 companies.

## Verdict

Benney is right, and it is worse than redundant: Skills has no content of its own. Seven blocks, and each is either a second scoreboard for the deal (President's Club, five trophies, the equity chart with "P01 · d3 !!" chips, six axes, the dossier) or a door back into a deal meeting (every **Practice →**). Meanwhile the best content in the product (37 cited rival profiles, 12 industries' regulation and paper process, 24 cited market questions) sits as reading behind three chips on the Deal tab and seven routes nobody navigates to. The two tabs have their contents swapped.

## Two tabs, two jobs

- **Deal: what is true in this account.** Stage, the board, the committee, the next meeting, the timeline. No reading.
- **Skills: what is true in the market this account lives in.** Competition, Regulation, Market, as modules you play. No deal progress.

Test: if a block would read the same for a different account in the same industry, it belongs on Skills.

## What a module is

Four minutes, zero typing, one decision per screen: **one claim** (a cited fact that matters, e.g. CPS 230's fourth-party clause), **three decisions** (a buyer or rival says something; pick the response a veteran gives; the why names the fact), and **one carry**: the line or question you take into the room, shown on the card at the end. Scored once, then due again in spaced review. Built from content we have: competition.json (counters, asks, facts), verticals (regulation, paper blockers, veto reason), acumen (24 cards already in this shape), field signals (proof). Generated per seat × layer × industry by template, so every path gets a catalogue without hand-writing 444 modules.

## The catalogue (Anthropic × Banking & FSI)

Competition: vs OpenAI (staff already on ChatGPT), vs Google (the cloud they already have), vs Microsoft Copilot (the licence they already pay). Regulation: APRA CPS 230 (fourth parties, exit plans), CPS 234 (information security), model risk validation, the 90-day DPA. Market: how a bank buys AI (risk committee, MRM, procurement), the bank's P&L lever, who has already bought what.

## The wire

Deal → Skills: the next meeting's targets, the rival and the veto pick **one** module, shown as one quiet line in the huddle and at the top of Skills ("Before meeting 4: CPS 230 in four minutes"). Never a gate. Skills → Deal: a finished module's carry appears as a move in the room the module taught, and the buyer reacts to it; the debrief credits it ("Your CPS 230 line moved Eleni"). A missed market move in the room queues its module, not a generic rep.

## Is it true

Grok's lane. I flag that competition.json facts were checked 2026-11-30, and the regulation lists have no source or date per line (G11 risk).

## What leaves each tab

Deal loses the three chips and their panels (the rival stays as one deal fact in What's at stake, linking to its module). Skills loses President's Club, the trophies, the four skill families and Practice links, the equity chart, six axes. The dossier moves to Settings. Seven routes fold into modules or go; daily reps becomes the "Due" list on Skills.

## The smallest version

One module type (claim, three decisions, carry), generated for the deal's rival and the industry's veto regulation, wired to the huddle line and one room move, on every path.

## Bets ranked

1. Swap the contents: market to Skills, scoreboards out.
2. The module with a carry that becomes a room move.
3. The deal picks the module (one line in the huddle).
4. Reps fold into Skills as Due.

## Kill a darling

The six-axis diagnostic and its twin, the skill families: a second grading system the deal board replaced.

## Steelman against my top bet

Sellers like seeing wins piled up; removing trophies and President's Club strips the only long-run goal across layers. Answer: keep one line of record in Settings and let the next layer's deal be the goal.

## What the other reviewer will miss

Grok will design rich modules that cannot be generated for 12 industries × 37 rivals from our content without hand-writing each.

## Part 6B. Predicted felt failures

1. Modules feel like homework if the deal does not name one at the moment of need.
2. A carry that never shows up in the room will make modules feel optional within a week.
3. Regulation modules will read as a compliance quiz unless each decision is a buyer's line, not a definition.

```json
{
  "reviewer": "C",
  "round": 13,
  "site": "https://dealmaster.tech",
  "date": "2026-12-14",
  "scorecard": [
    {"surface": "/path", "dimension": "D3", "score": 3, "why": "The deal snapshot is clear; three intel chips of reading sit between the board and the timeline.", "benchmark": "Clari deal board: deal state only"},
    {"surface": "/path", "dimension": "D4", "score": 3, "why": "Market facts are there to read, never to practise.", "benchmark": "Mindtickle: read, then role-play"},
    {"surface": "/path", "dimension": "D6", "score": 4, "why": "One action, one timeline after Round 12.", "benchmark": "Linear issue view"},
    {"surface": "/path", "dimension": "D7", "score": 3, "why": "Rival facts cited; regulation lines carry no source or date.", "benchmark": "Klue battlecards with dated sources"},
    {"surface": "/path", "dimension": "D9", "score": 4, "why": "Chips and board finished in Round 12.", "benchmark": "Apple Settings"},
    {"surface": "/path", "dimension": "D10", "score": 3, "why": "Nothing pulls you from the deal into learning that would help it.", "benchmark": "Duolingo: the next lesson is named"},
    {"surface": "/skills", "dimension": "D3", "score": 1, "why": "Seven blocks, all a second view of the deal or a door back into it.", "benchmark": "Brilliant course map: one job"},
    {"surface": "/skills", "dimension": "D4", "score": 1, "why": "No content to learn; Practice opens a deal meeting.", "benchmark": "Second Nature: scenario practice by topic"},
    {"surface": "/skills", "dimension": "D6", "score": 2, "why": "No obvious next thing; daily reps is a pill at the top.", "benchmark": "Duolingo home: one next lesson"},
    {"surface": "/skills", "dimension": "D7", "score": 3, "why": "Scores like 100% ACV protected and 0% Consumption Architecture read as invented.", "benchmark": "Gong scorecards from real calls"},
    {"surface": "/skills", "dimension": "D9", "score": 2, "why": "P01 · d3 !! chips and chess marks are pre-Round-12 vocabulary.", "benchmark": "Stripe dashboard"},
    {"surface": "/skills", "dimension": "D10", "score": 2, "why": "Trophies with no route to winning them.", "benchmark": "Duolingo league: one reason to return"},
    {"surface": "/reps", "dimension": "D4", "score": 3, "why": "Spaced misses work; market cards mixed in without context.", "benchmark": "Anki: due list"},
    {"surface": "/brief/rivals", "dimension": "D4", "score": 2, "why": "Strong battlecards, read only.", "benchmark": "Klue: battlecard plus practice"},
    {"surface": "/briefing", "dimension": "D3", "score": 2, "why": "A long read reached only from a chip link.", "benchmark": "Stratechery summary box"}
  ],
  "findings": [
    {"id": "R13-C-001", "surface": "/skills", "state": "mid-deal, after meeting 3", "viewport": "both", "persona": "P4", "dimension": "D3", "kind": "bet", "title": "Swap the tabs' contents: market to Skills, scoreboards out", "evidence": [{"type": "screenshot", "ref": "1440-36-mid-deal-skills.png"}, {"type": "screenshot", "ref": "1440-35-mid-deal-path.png"}], "current": "Skills shows seven progress or practice blocks that restate the deal. The market, regulation and rival content sits on the Deal tab behind three chips.", "proposed": "Skills holds Competition, Regulation and Market modules for your seat and industry. Deal holds only the account. Removes the chips, President's Club, trophies, skill families, equity chart and six axes.", "benchmark": "Klue plus Mindtickle: intel you practise, separate from the CRM deal view", "impact": 3, "effort": "L", "scope": "every path", "guardrail": "clear", "bet": {"thesis": "Each tab gets one job; nothing is said twice.", "synergy": "Content exists in competition.json, verticals and acumen.", "trial": "Ship both tabs on every path in one wave.", "kill_metric": "Skills visits per deal do not rise above today's."}, "confidence": "High"},
    {"id": "R13-C-002", "surface": "/skills", "state": "Skills, skill family rows", "viewport": "both", "persona": "P6", "dimension": "D4", "kind": "finding", "title": "Practice links send you back into a deal meeting", "evidence": [{"type": "screenshot", "ref": "1440-36-mid-deal-skills.png"}], "current": "Every Practice → on a skill opens a deal room meeting, the same one the Deal tab already offers.", "proposed": "Remove the skill families and their links. Sales skills are trained in the deal; Skills trains market knowledge.", "benchmark": "Second Nature: practice scenarios separate from live deals", "impact": 3, "effort": "S", "scope": "every path", "guardrail": "clear", "code_ref": "skills page links to /room/tier/drill", "confidence": "High"},
    {"id": "R13-C-003", "surface": "/skills", "state": "Skills module, end screen", "viewport": "both", "persona": "P3", "dimension": "D4", "kind": "bet", "title": "A module is one claim, three decisions, one carry", "evidence": [{"type": "screenshot", "ref": "1440-37-mid-deal-reps.png"}], "current": "Market knowledge appears as 24 cards mixed into daily reps and as pages to read.", "proposed": "Four-minute module: one cited claim, three buyer or rival lines to answer, one carry line to take into the room. Generated by template from content per seat, layer and industry.", "benchmark": "Brilliant: short interactive lessons with one takeaway", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": {"thesis": "Knowledge sticks when it is used in a decision, then carried.", "synergy": "acumen cards already have the question, options and why.", "trial": "Generate rival and regulation modules for every path.", "kill_metric": "Module completion under 50% when offered by the huddle."}, "confidence": "Medium"},
    {"id": "R13-C-004", "surface": "/room/[tier]/[mode]", "state": "huddle, before meeting 4", "viewport": "both", "persona": "P8", "dimension": "D10", "kind": "bet", "title": "The deal names one module before the meeting that needs it", "evidence": [{"type": "screenshot", "ref": "1440-34-pillar2-first-room.png"}], "current": "Nothing links the next meeting's rival or regulator to anything to learn.", "proposed": "One quiet line in the huddle and at the top of Skills: the module this meeting needs, picked from its targets, the rival and the veto. Never a gate.", "benchmark": "Duolingo: the next lesson is named for you", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": {"thesis": "Learning lands when the deal asks for it.", "synergy": "Targets, rival and veto are already on the huddle.", "trial": "Every huddle from meeting 2.", "kill_metric": "Fewer than a third open the named module."}, "confidence": "Medium"},
    {"id": "R13-C-005", "surface": "/room/[tier]/[mode]", "state": "Skills module to meeting room move", "viewport": "both", "persona": "P8", "dimension": "D10", "kind": "bet", "title": "A module's carry becomes a move the buyer reacts to", "evidence": [{"type": "screenshot", "ref": "1440-28-room-mid.png"}], "current": "The room never rewards market knowledge as market knowledge.", "proposed": "When you have the carry, the matching move is in your hand and the veto seat reacts in words; the debrief credits the module. Without it the move still exists, unmarked.", "benchmark": "Mass Effect: dialogue options unlocked by what you learned", "impact": 3, "effort": "L", "scope": "every path", "guardrail": "clear", "bet": {"thesis": "Payback in the room is the reason to do the module.", "synergy": "Room moves already carry signals; add a module tag.", "trial": "Rival and regulation moves on every path.", "kill_metric": "Pick rate of tagged moves does not differ with and without the module."}, "confidence": "Medium"},
    {"id": "R13-C-006", "surface": "/path", "state": "Deal page, intel chips", "viewport": "both", "persona": "P4", "dimension": "D3", "kind": "finding", "title": "Intel chips are reading on a page about the account", "evidence": [{"type": "screenshot", "ref": "1440-35-mid-deal-path.png"}], "current": "Competitive, Market and Regulation chips open long panels between the deal board and the timeline.", "proposed": "Remove the chips. Keep the rival and the veto as deal facts in What's at stake, each linking to its module on Skills.", "benchmark": "Salesforce opportunity: account facts, not encyclopaedia", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High"},
    {"id": "R13-C-007", "surface": "/brief/rivals", "state": "seven reference routes", "viewport": "both", "persona": "P5", "dimension": "D6", "kind": "finding", "title": "Seven reference routes reached only from chip links", "evidence": [{"type": "screenshot", "ref": "1440-39-mid-deal-brief-rivals.png"}, {"type": "screenshot", "ref": "1440-41-mid-deal-briefing.png"}], "current": "/brief, /brief/pitch, /brief/rivals, /briefing, /signals, /competition, /cases each hold part of the market story.", "proposed": "Fold their content into modules; keep at most one deep reference per module (the battlecard). Remove the rest of the routes.", "benchmark": "Notion: one home per document", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium"},
    {"id": "R13-C-008", "surface": "/skills", "state": "Skills, progress blocks", "viewport": "both", "persona": "P7", "dimension": "D3", "kind": "finding", "title": "Four scoreboards for one deal", "evidence": [{"type": "screenshot", "ref": "1440-36-mid-deal-skills.png"}], "current": "President's Club, five trophies, the equity chart and the six axes each score progress differently from the deal board and stage.", "proposed": "Remove all four. The deal stage is the one score; the dossier moves to Settings as your record.", "benchmark": "Stripe: one number per page", "impact": 3, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High"},
    {"id": "R13-C-009", "surface": "/skills", "state": "Deal forensics chips", "viewport": "both", "persona": "P7", "dimension": "D9", "kind": "finding", "title": "P01 · d3 !! survives from the pillar era", "evidence": [{"type": "screenshot", "ref": "1440-36-mid-deal-skills.png"}], "current": "The equity chart labels meetings P01 · d1 with chess marks, after Round 12 named them Meeting 1 to 12.", "proposed": "Goes with the chart (C-008).", "benchmark": "One vocabulary", "impact": 1, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High"},
    {"id": "R13-C-010", "surface": "/reps", "state": "Skills to reps", "viewport": "both", "persona": "P3", "dimension": "D4", "kind": "bet", "title": "Daily reps become the Due list on Skills", "evidence": [{"type": "screenshot", "ref": "1440-37-mid-deal-reps.png"}], "current": "Reps is its own route; market cards and missed moves mix with no context.", "proposed": "Skills opens with Due: missed room moves and modules due for spaced review, one list. Removes the reps card and the Deal page's reps link.", "benchmark": "Anki due queue", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": {"thesis": "One place to keep sharp.", "synergy": "dueSharpen already computes it.", "trial": "Every path.", "kill_metric": "Due items cleared per week falls."}, "confidence": "Medium"},
    {"id": "R13-C-011", "surface": "/room/[tier]/[mode]", "state": "debrief to Skills", "viewport": "both", "persona": "P3", "dimension": "D4", "kind": "finding", "title": "A missed market move should queue its module", "evidence": [{"type": "screenshot", "ref": "1440-24-debrief.png"}], "current": "A miss on a rival or regulation move returns as a generic rep.", "proposed": "The debrief names the module the miss belongs to; it goes to Due on Skills.", "benchmark": "Duolingo: mistakes feed practice", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium"},
    {"id": "R13-C-012", "surface": "/path", "state": "Deal page, regulation panel", "viewport": "both", "persona": "P6", "dimension": "D7", "kind": "finding", "title": "Regulation lines carry no source or date", "evidence": [{"type": "screenshot", "ref": "1440-35-mid-deal-path.png"}], "current": "What the rules demand lists five lines per industry with no citation.", "proposed": "Every regulation claim in a module carries a source and a checked date under the freshness gate.", "benchmark": "Klue: dated sources on every card", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "High"},
    {"id": "R13-C-013", "surface": "/skills", "state": "Skills catalogue", "viewport": "both", "persona": "P9", "dimension": "D4", "kind": "finding", "title": "Catalogue generated per seat, layer and industry", "evidence": [{"type": "screenshot", "ref": "1440-36-mid-deal-skills.png"}], "current": "Content is per layer (rivals) and per industry (regulation) but never joined into one catalogue.", "proposed": "Catalogue = rivals for your seat's layer × your industry's regulation × market; three shelves, each a short list, done or not.", "benchmark": "Brilliant course map", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium"},
    {"id": "R13-C-014", "surface": "/skills", "state": "Skills top", "viewport": "both", "persona": "P5", "dimension": "D6", "kind": "finding", "title": "Skills needs one next thing at the top", "evidence": [{"type": "screenshot", "ref": "1440-36-mid-deal-skills.png"}], "current": "The first block is a daily reps pill; nothing says what to do now.", "proposed": "Top: the module your next meeting needs, one action. Then Due, then the shelves.", "benchmark": "Duolingo home", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High"},
    {"id": "R13-C-015", "surface": "/settings", "state": "Skills to Settings", "viewport": "both", "persona": "P9", "dimension": "D10", "kind": "finding", "title": "Your record lives in Settings, once", "evidence": [{"type": "screenshot", "ref": "1440-36-mid-deal-skills.png"}], "current": "The proof dossier, wins and layer trophies sit on Skills.", "proposed": "One record section in Settings: deals won per layer, the dossier export. Removes it from Skills.", "benchmark": "LinkedIn profile: the record, not the work", "impact": 1, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "Medium"},
    {"id": "R13-C-016", "surface": "/path", "state": "Deal tab to Skills tab", "viewport": "both", "persona": "P4", "dimension": "D3", "kind": "finding", "title": "One rule decides which tab a block goes on", "evidence": [{"type": "screenshot", "ref": "1440-35-mid-deal-path.png"}], "current": "No rule; market content landed on Deal because the Brief tab was merged into it.", "proposed": "If a block reads the same for another account in the same industry, it goes on Skills. Gate it.", "benchmark": "G13 say it once", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High"}
  ],
  "not_tested": [
    {"item": "Live world facts for the AU banking matchup", "reason": "Grok's lane"},
    {"item": "Phone", "reason": "Screen pack only"}
  ]
}
```
