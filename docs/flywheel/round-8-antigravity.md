# Round 8: Reviewer B (Antigravity)

### Verdict

The room looks like a lit boardroom yet plays like a crowded control panel. On a settled weak move, 22 blocks and six voices speak at once—including a paraphrase box repeating the buyer and a full-width coach strip lecturing about the *next* turn's signal. Before Meeting 2, two clinical white forms total 355 words and 17 cards—where "Enter meeting 2 with Pod" opens a second brief—before snapping into lamplight. Fixing Deal Master is now a subtraction problem.

### The one-question thesis

Enforce one loud voice per beat and delete every surface restating it: cut the paraphrase card, fold the coach banner into the backchannel pill, drop echoed player lines, and cut prep from three screens to one. On `ready`, only prompt and moves speak; on `reply`, only the buyer; on `state`, only verdict and `Continue`.

### The anchor

One 8–10 word **Meeting Anchor** from each drill's existing prompt and target signals across all 87 paths (e.g., *"Leave with their baseline metric and budget owner"*). It headlines the Team Huddle, replaces `Pillar 01 · Meeting 1 of 3` in the room header beside two signal dots, and opens Debrief by answering whether you won it.

### Prep as a team conversation

1. **One lamplit Team Huddle replaces Strategy Room, Briefing, and Title Card** (warm paper; zero white forms or alignment bars).
2. **Headline:** Serif anchor plus buyer faces (flagging anyone still guarded).
3. **RVP (1 line):** Names what last meeting locked or who left guarded.
4. **SE (1 line):** Offers two tactical angles for this meeting.
5. **One choice (`1` / `2`):** Opening play (Meeting 1) or delegated SE asset (Meeting 2+)—never both.
6. **One action (`Walk in · Enter`):** Enters Turn 1 directly.

### Bets ranked

1. **R8-B-001 (One Team Huddle):** Merge Strategy Room, Briefing, and Title Card into one lamplit huddle (17 cards → 4, 355 words → ~90, 2 picks → 1).
2. **R8-B-002 (Cut "X hears"):** Drop the paraphrase card and read beat so the buyer's serif line owns the table and turns run 700ms crisper.
3. **R8-B-003 (Collapse coach banner):** Fold the permanent strip into the backchannel pill so one voice speaks per beat.
4. **R8-B-004 (Meeting Anchor):** Thread one 10-word mission from Huddle → Room → Debrief across every path.

### Kill a darling

Kill the **"You · Account Executive"** nameplate below the table (`R8-B-005`). Every turn it states your job title in heavy black and eats 36px between wood and dock.

### Steelman against my top bet

Collapsing Strategy Room, Briefing, and Title Card into one huddle (`R8-B-001`) risks hiding account intel and removing the pause before a new room. If first-time learners miss buyer context or overlook their delegated proof asset, Turn 1 could feel abrupt.

### What the other two will miss

- **Grok (A):** The settled coach strip leaks the *next* turn's whisper (`R8-B-006`) and `1×` speed is dead code (`R8-B-007`).
- **Claude (C):** How violently clinical white prep forms and two overlapping radio picks break lamplit immersion before Turn 1.

```json
{
  "reviewer": "B",
  "round": 8,
  "site": "https://dealmaster.tech",
  "date": "2026-12-13",
  "scorecard": [
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D2", "score": 2.5, "why": "Clicking Enter meeting 2 with Pod opens a second prep form; sticky phone bar occludes the second radio choice.", "benchmark": "Superhuman: every primary action advances immediately without surprise intermediate forms" },
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D3", "score": 2, "why": "Meeting 2 prep spans two screens, 17 cards, 355 words, duplicate ledgers, duplicate pod rosters, and two radio picks.", "benchmark": "Stripe: one concise brief with zero repeated rails" },
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D6", "score": 2.5, "why": "Detached Strategy Room and Briefing force four transitions between debrief and Meeting 2 Turn 1.", "benchmark": "Duolingo: one tap from summary into the next live round" },
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D9", "score": 2.5, "why": "Clinical white cards, teal status pills, and an 86% alignment bar clash starkly with the lamplit room.", "benchmark": "Linear: prep and workspace share one tonal craft" },
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D10", "score": 2.5, "why": "Reads like a pre-flight checklist instead of a focused hallway conversation with your RVP and SE.", "benchmark": "Mass Effect: pre-mission briefing plays as tight squad dialogue" },

    { "surface": "/room/[tier]/[mode]", "dimension": "D2", "score": 3, "why": "Beat choreography is solid, but a wrong-turn coach whisper and paraphrase beat fight the buyer's reply.", "benchmark": "Ace Attorney: one beat, one clear focal change" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D3", "score": 2.5, "why": "Six text voices and 22 blocks compete on a settled weak move, with four doors to two drawers.", "benchmark": "Linear: strict density with zero duplicated status text" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D6", "score": 3.5, "why": "Keyboard play is fast, though top header lacks the meeting's anchor goal and keeps a dead 1x speed pill.", "benchmark": "Superhuman: every visible control is live and purposeful" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D9", "score": 3.5, "why": "Ink and lamplight table shines, undermined by floating white paraphrase boxes, black job-title pill, and full-width coach strip.", "benchmark": "Things 3: quiet stage where nothing competes with the line" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D10", "score": 3.5, "why": "Strong boardroom atmosphere and buyer lines, diluted by over-explaining every subtext and retiring voice with pure silence.", "benchmark": "Disco Elysium: trust the buyer's line to carry the subtext" },

    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D2", "score": 3.5, "why": "Interactive Move by move timeline works well, though a collapsed duplicate sharpen panel still lingers below.", "benchmark": "Gong: single interactive call timeline owns all moment review" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D3", "score": 3.5, "why": "Round 7 cut sidebar quote duplication, yet top-right Deal stage pill still duplicates Column 1 directly underneath.", "benchmark": "Stripe: each metric appears once in its canonical slot" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D6", "score": 3.5, "why": "Clear Continue handoff, but four horizontal footer items crowd the bottom bar on laptop.", "benchmark": "Linear: one secondary action left, one primary action right" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D9", "score": 3.5, "why": "Portrait plates in warm, even, or cool light look refined; footer row crowding weakens the closing frame.", "benchmark": "Apple Fitness+: unhurried, screenshot-worthy summary frame" },
    { "surface": "/room/[tier]/[mode]#debrief", "dimension": "D10", "score": 3.5, "why": "Monday follow-up and peer challenge add pull, though headline lacks tie-back to the meeting's opening anchor.", "benchmark": "Granola: summary explicitly answers the meeting's stated goal" }
  ],
  "findings": [
    {
      "id": "R8-B-001",
      "surface": "/room/[tier]/[mode]",
      "state": "prep flow between Meeting 1 debrief and Meeting 2 Turn 1",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "bet",
      "title": "Merge Strategy Room, Briefing, and Title Card into one Team Huddle",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b5-strategy-room.png" },
        { "type": "screenshot", "ref": "benney/b6-meeting-2-brief.png" },
        { "type": "metric", "ref": "benney/b6-meeting-2-brief.png", "metric": { "name": "combined_prep_words_m2", "value": 355, "unit": "words", "tool": "Chrome DevTools" } }
      ],
      "current": "Between debrief and Meeting 2, players cross three screens, 17 white clinical cards, 355 words, duplicate pod rosters and ledgers, and two overlapping radio picks.",
      "proposed": "Replace Strategy Room, Briefing, and Title Card with one lamplit Team Huddle in warm paper: serif anchor, buyer faces, one RVP memory line, one SE prompt, and one 2-card choice. Removes two screens, 13 cards, and ~265 words.",
      "benchmark": "Mass Effect: concise pre-mission squad conversation flows straight into the scene",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "Turning clinical double-form prep into a 15-second lamplit team conversation eliminates cognitive overload and makes entering the room feel continuous.",
        "synergy": "Reuses existing memory lines, pod cast, buyer portraits, pre-call plays, and delegation options while deleting Strategy Room and Title Card transitions.",
        "trial": "Ship unified Team Huddle across all meetings on every path; measure prep-to-turn-1 drop-off and Meeting 2 completion.",
        "kill_metric": "Meeting 2 start rate or first-turn accuracy drops compared to two-screen prep."
      },
      "code_ref": "src/components/room-session.tsx:669-835 (breakout + brief phases), src/components/reveal/strategy-breakout.tsx, src/components/reveal/deal-pod-card.tsx",
      "confidence": "High"
    },
    {
      "id": "R8-B-002",
      "surface": "/room/[tier]/[mode]",
      "state": "reply and settled beats with paraphrase card over tabletop",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "bet",
      "title": "Retire the X hears paraphrase card and its read beat",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b1-room-reply-hears.png" },
        { "type": "screenshot", "ref": "final_step_48.png" },
        { "type": "metric", "ref": "final_step_48.png", "metric": { "name": "simultaneous_text_voices_settled", "value": 6, "unit": "voices", "tool": "Chrome DevTools" } }
      ],
      "current": "A white paraphrase box (Jisoo hears) pops over the wood table at L3, restating what the buyer's own line and the dock verdict already communicated.",
      "proposed": "Delete the paraphrase card and remove the read beat from the reveal sequence so the buyer's serif line owns the table unmediated. Removes one overlay card, one beat, and 700ms of wait per turn.",
      "benchmark": "Disco Elysium: let sharp character dialogue carry its own subtext without explaining the joke",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "Trusting the buyer's authored reply removes the #1 source of screen clutter and makes every turn feel faster, sharper, and more adult.",
        "synergy": "Simplifies the reveal planner and attention budget in one pass, letting evidence slips keep their table slot without being covered.",
        "trial": "Remove the read beat and paraphrase card across all paths and compare turn pace and miss-recovery rates.",
        "kill_metric": "Learner miss rate on follow-up reps rises by more than 5 points."
      },
      "code_ref": "src/lib/tokens.ts:368 (BEAT_ATTENTION.read), src/components/reveal/wide-table-stage.tsx:507-517 ([data-hears]), src/components/room-session.tsx:1004-1007",
      "confidence": "High"
    },
    {
      "id": "R8-B-003",
      "surface": "/room/[tier]/[mode]",
      "state": "your move and settled reaction beats with full-width coach strip",
      "viewport": "both",
      "persona": "P2",
      "dimension": "D10",
      "kind": "bet",
      "title": "Collapse the permanent coach strip into the backchannel pill",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b1-room-reply-hears.png" },
        { "type": "screenshot", "ref": "final_step_48.png" },
        { "type": "metric", "ref": "final_step_48.png", "metric": { "name": "coach_strip_width_px", "value": 1375, "unit": "px", "tool": "Chrome DevTools" } }
      ],
      "current": "A 1375px full-width pod strip runs permanently between the table and action dock, competing with the buyer's line on every turn and duplicating the backchannel pill.",
      "proposed": "Remove the permanent horizontal coach strip from the main stage and route routine pod notes into the top-right backchannel pill (unread dot, one tap to inspect); surface inline only on critical debt or cut-in alerts. Removes 61px of permanent banner noise.",
      "benchmark": "Linear: secondary collaboration stays collapsed to one indicator until invited",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "Removing the constant backseat narrator lets the player read the buyer directly, cutting visual layers between question and answer from four to two.",
        "synergy": "Uses the existing backchannel pill, unread badge, and slide-over drawer already in the room header with zero new surfaces.",
        "trial": "Default pod whispers collapsed to the header pill on all paths while keeping critical alerts visible.",
        "kill_metric": "First-time drill pass rate drops by more than 5 points across new learners."
      },
      "code_ref": "src/components/reveal/team-aside.tsx:95-169 ([data-backchannel-nudge]), src/components/room-session.tsx:1150-1160",
      "confidence": "High"
    },
    {
      "id": "R8-B-004",
      "surface": "/room/[tier]/[mode]",
      "state": "prep headline, room top bar, and debrief headline across all 87 paths",
      "viewport": "both",
      "persona": "P3",
      "dimension": "D10",
      "kind": "bet",
      "title": "Thread one 10-word Meeting Anchor from Huddle to Room to Debrief",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b6-meeting-2-brief.png" },
        { "type": "screenshot", "ref": "benney/b2-room-your-move.png" },
        { "type": "screenshot", "ref": "benney/b4-debrief.png" }
      ],
      "current": "Brief shows a dry topic title, the room header shows Pillar 01 · Meeting 1 of 3 without a goal, and debrief says generic Next meeting earned.",
      "proposed": "Replace the dry topic title and room kicker with one 10-word action anchor per meeting (e.g., Leave with their baseline metric and budget owner) in Huddle, top bar, and Debrief outcome. Removes the generic kicker text.",
      "benchmark": "Hades / Citizen Sleeper: one crisp objective sentence anchors the entire run from briefing to recap",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "Giving every meeting one memorable sentence turns scattered MEDDPICC terms into a real sales mission the player remembers mid-turn and on Monday.",
        "synergy": "Maps directly onto existing drill prompts, target signals, and authored settings across all 12 rubric drills and 132 arc drills (all 87 paths).",
        "trial": "Add a concise anchor string to the 12 rubric drills (with authored overrides) and wire it into Huddle, top bar, and Debrief.",
        "kill_metric": "Players still fail to recall the meeting's goal immediately after Turn 1 in playtests."
      },
      "code_ref": "curriculum/rubrics/tier-*.json (drills[].title/prompt), src/components/room-session.tsx:767,1063,1960",
      "confidence": "High"
    },
    {
      "id": "R8-B-005",
      "surface": "/room/[tier]/[mode]",
      "state": "all live turns on desktop stage",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "upgrade",
      "title": "Kill the You · Account Executive nameplate below the table",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b2-room-your-move.png" },
        { "type": "screenshot", "ref": "final_step_48.png" }
      ],
      "current": "A heavy charcoal You · Account Executive nameplate sits below the table edge on every turn, restating the player's role while stealing visual weight.",
      "proposed": "Remove the You · Account Executive nameplate completely; the player's own paper and glass on the near table edge and the Your move tray already establish first-person perspective. Frees 36px of central stage height.",
      "benchmark": "Papers Please: first-person desk perspective never labels the player's own seat",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/reveal/wide-table-stage.tsx:530-540 ([data-you-pill])",
      "confidence": "High"
    },
    {
      "id": "R8-B-006",
      "surface": "/room/[tier]/[mode]",
      "state": "settled weak move reaction beat (Turn 2 showing Turn 3 whisper)",
      "viewport": "both",
      "persona": "P2",
      "dimension": "D2",
      "kind": "fix",
      "title": "Coach strip leaks the next turn's whisper during the current reaction",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_48.png" },
        { "type": "quote", "ref": "https://dealmaster.tech/room/1/drill-1", "quote": "Pin a hard baseline number before talking price." }
      ],
      "current": "While Turn 2's Flagged reaction teaches Open with what you already know, the pod strip already advances to Turn 3's Metrics whisper, giving two contradictory instructions at once.",
      "proposed": "Freeze the backchannel beat input while a reaction is active so next-turn whispers never render until the player clicks Continue. Removes conflicting cross-turn advice.",
      "benchmark": "Ace Attorney: next-turn prompts never appear while resolving the current consequence",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:951-966 passes advanced `beat` instead of `reaction ? null : beat` to deriveBackchannelThread",
      "confidence": "High"
    },
    {
      "id": "R8-B-007",
      "surface": "/room/[tier]/[mode]",
      "state": "top header utility bar on pre-call brief and live room",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Remove dead 1x playback speed pill after turning buyer voice off",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b2-room-your-move.png" },
        { "type": "screenshot", "ref": "final_step_48.png" }
      ],
      "current": "Buyer voice playback is disabled, yet a 1x speed button still sits in the top-right utility bar on both the pre-call brief and every turn of the room.",
      "proposed": "Remove the 1x speed button whenever voice is disabled, and hide room audio controls from the pre-call brief header altogether. Cuts three dead or premature chrome controls.",
      "benchmark": "Linear: disabled capabilities leave zero inert buttons in the toolbar",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:634-641 (speed toggle), :748 (roomControls on brief); src/lib/audio-director.ts (VOICE_ON = false)",
      "confidence": "High"
    },
    {
      "id": "R8-B-008",
      "surface": "/room/[tier]/[mode]",
      "state": "desktop live room with seated buyer speaking",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Remove duplicate speaker role eyebrow on the desktop tabletop",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_48.png" },
        { "type": "screenshot", "ref": "benney/b2-room-your-move.png" }
      ],
      "current": "The desktop tabletop prints HEAD OF AI PLATFORM right above the quote even though Jisoo's lit seat card 28px away already displays Jisoo · Head of AI Platform.",
      "proposed": "Hide the tabletop eyebrow on desktop whenever the active speaker is seated at the table, keeping it only for unseated remote guests and phone viewports. Removes repeated text inside the focal area.",
      "benchmark": "Stripe: never print the same entity header twice within one glance",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/reveal/wide-table-stage.tsx:490-494 (activeSpeakerEyebrow renders even when isSeatedSpeaker is true)",
      "confidence": "High"
    },
    {
      "id": "R8-B-009",
      "surface": "/room/[tier]/[mode]",
      "state": "settled reaction dock on desktop and 390px phone",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Drop the repeated You quote echo inside the settled reaction dock",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b1-room-reply-hears.png" },
        { "type": "screenshot", "ref": "final_step_48.png" }
      ],
      "current": "After the player's line already appeared on the table during commit and thinking, the settled dock reprints You: plus two full lines of the same text above the verdict.",
      "proposed": "Remove the echoed You line from the settled reaction dock so the dock carries only the verdict, floor delta, one-line lesson on a miss, and Continue. Cuts two lines of duplicate text and stops mobile truncation.",
      "benchmark": "Duolingo: the feedback bar states the verdict and fix without repeating the prompt you just tapped",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:1427-1431 (learnerTurn echo inside ReactionCard)",
      "confidence": "High"
    },
    {
      "id": "R8-B-010",
      "surface": "/room/[tier]/[mode]",
      "state": "all turn beats governed by the attention system",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D2",
      "kind": "upgrade",
      "title": "Tighten attention budgets to strictly one loud focus per beat",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b1-room-reply-hears.png" },
        { "type": "screenshot", "ref": "benney/b2-room-your-move.png" }
      ],
      "current": "On settled beats, quote, paraphrase box, coach strip, HUD ledger, and reaction dock all stay at full opacity simultaneously, leaving no single focal target.",
      "proposed": "Tighten the attention budget to at most one L3 and one L2 per beat: ready lights moves L3 and prompt L1; reply lights quote L3 and speaker L2; state lights dock L3 and changed meter L2 while dimming quote and seats to L0.",
      "benchmark": "Superhuman: strict single-focus elevation guides the eye in under half a second",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/lib/tokens.ts:348-371 (ATTENTION.budget and BEAT_ATTENTION); enforce in tests/rubric/attention.test.ts",
      "confidence": "High"
    },
    {
      "id": "R8-B-011",
      "surface": "/room/[tier]/[mode]",
      "state": "top two header rows on desktop live room",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Collapse four header drawer triggers into one quiet reference bar",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b2-room-your-move.png" },
        { "type": "screenshot", "ref": "final_step_48.png" },
        { "type": "metric", "ref": "final_step_48.png", "metric": { "name": "live_room_chrome_elements", "value": 22, "unit": "blocks", "tool": "Chrome DevTools" } }
      ],
      "current": "Row 1 and Row 2 show Brief, Deal ledger, Signals, #call-backchannel, and Thread (2) >—five separate triggers across three bands opening only two panels, with mismatched counts 1 vs 2.",
      "proposed": "Merge the Brief and Deal ledger chrome into one compact top-bar reference strip (Anchor + Floor % + Brief pill + single Backchannel pill with real unread count), retiring the separate Row 2 telemetry bar. Frees 44px of vertical stage space.",
      "benchmark": "Linear: one unified 48px command header instead of stacked utility bars",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:1050-1120 (flow-bar + DealTelemetryRibbon), src/components/reveal/team-aside.tsx:160-167",
      "confidence": "High"
    },
    {
      "id": "R8-B-012",
      "surface": "/room/[tier]/[mode]",
      "state": "your move beat after opening or verifying a signal",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Stop showing earned signals twice in the ribbon and on the table",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b2-room-your-move.png" }
      ],
      "current": "Once a buyer gives a metric, it sits both as a status chip in the telemetry ribbon (Metrics · Buyer 1/2) and as a paper slip on the tabletop.",
      "proposed": "Keep target signal progress anchored to the top bar's Anchor dots only, and let tabletop slips show purely the earned buyer evidence quotes on click—removing the separate ribbon signal cluster.",
      "benchmark": "Papers Please: earned documents live on the desk, never duplicated in a second status bar",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/reveal/deal-telemetry-ribbon.tsx (signal cluster) vs src/components/reveal/wide-table-stage.tsx:506 (EvidenceSlips)",
      "confidence": "High"
    },
    {
      "id": "R8-B-013",
      "surface": "/room/[tier]/[mode]",
      "state": "Strategy Room primary CTA before Meeting 2",
      "viewport": "both",
      "persona": "P6",
      "dimension": "D6",
      "kind": "fix",
      "title": "Strategy Room button promises Meeting 2 but opens a second brief",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b5-strategy-room.png" },
        { "type": "screenshot", "ref": "benney/b6-meeting-2-brief.png" },
        { "type": "quote", "ref": "https://dealmaster.tech/room/1/drill-2", "quote": "Enter meeting 2 with Pod" }
      ],
      "current": "Clicking Enter meeting 2 with Pod on the Strategy Room routes to a second 200-word briefing screen with a second radio choice instead of entering the meeting.",
      "proposed": "Route directly from the unified Team Huddle (or Strategy Room confirm) straight into Turn 1 of Meeting 2, removing the redundant second briefing stop and duplicate Pre-call play selector on Meeting 2+.",
      "benchmark": "Superhuman: action button labels match the exact next state",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:704 (confirmBreakout sets phase to 'brief' instead of 'room'); src/components/reveal/strategy-breakout.tsx:203",
      "confidence": "High"
    },
    {
      "id": "R8-B-014",
      "surface": "/room/[tier]/[mode]",
      "state": "Strategy Room before Meeting 2",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Remove the 86% Pod Alignment bar and teal capsules from Strategy Room",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b5-strategy-room.png" }
      ],
      "current": "Strategy Room renders an 86% Pod alignment progress meter in the right rail and teal status pills across all three teammates, clashing with neutral room craft.",
      "proposed": "Delete the Pod alignment percentage card and replace teal teammate pills with neutral warm paper and ink hairlines, letting the RVP's one-line callout carry internal alignment.",
      "benchmark": "Things 3: restrained warm paper surfaces with zero decorative score bars",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/reveal/pod-alignment-card.tsx, src/components/reveal/strategy-breakout.tsx:98,112-125,136,183 (scale teal leaks)",
      "confidence": "High"
    },
    {
      "id": "R8-B-015",
      "surface": "/room/[tier]/[mode]",
      "state": "pre-call brief on 390px phone viewport",
      "viewport": "390",
      "persona": "P2",
      "dimension": "D6",
      "kind": "fix",
      "title": "Sticky mobile brief CTA occludes the second Pre-Call Play choice",
      "evidence": [
        { "type": "screenshot", "ref": "journey/m1_01_brief_390.png" }
      ],
      "current": "On 390x844, the sticky bottom Enter the room bar sits directly on top of the second Pre-call play radio card, blocking sight and touch on entry.",
      "proposed": "Remove the extra Account intel bullets and field-signal row from the mobile prep body (folding intel behind Brief) and add bottom scroll padding so both play choices sit cleanly above the pinned CTA.",
      "benchmark": "Apple iOS sheets: sticky action bars never cover interactive radio options",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:791-817 (sticky bottom-3 overlaps PreCallPlaySelector at 390x844)",
      "confidence": "High"
    },
    {
      "id": "R8-B-016",
      "surface": "/room/[tier]/[mode]",
      "state": "debrief screen after a meeting with misses",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Remove duplicate Moves to sharpen accordion and Deal stage header pill",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b4-debrief.png" }
      ],
      "current": "Debrief still mounts a separate Moves to sharpen accordion right below the interactive Move by move timeline, and top-right Deal · Pipeline repeats Column 1 Deal stage directly underneath.",
      "proposed": "Delete the separate Moves to sharpen accordion (auto-opening Move by move on the first missed move instead) and remove the redundant top-right Deal · Pipeline badge so each fact appears once.",
      "benchmark": "Gong: one call timeline inspects every missed turn without a second list",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:1950 (Deal · after.label), :2082 (MovesToSharpen below CallMoment)",
      "confidence": "High"
    },
    {
      "id": "R8-B-017",
      "surface": "/room/[tier]/[mode]",
      "state": "debrief bottom action footer on 1440px laptop",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D9",
      "kind": "upgrade",
      "title": "Declutter the four-item Debrief footer into one clear next step",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b4-debrief.png" }
      ],
      "current": "The debrief footer squeezes four competing controls onto one row: Practice again, Challenge a colleague, next-buyer preview text, and Continue.",
      "proposed": "Move the next-buyer preview into the bottom of How you left the room, move Challenge a colleague into the Follow-up card header beside Copy, and leave the footer with only Practice again left and Continue right.",
      "benchmark": "Linear: modal and flow footers hold at most one secondary and one primary action",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:2118-2180 (four items inside Band C footer)",
      "confidence": "High"
    },
    {
      "id": "R8-B-018",
      "surface": "/room/[tier]/[mode]",
      "state": "turn commit, buyer reply landing, and evidence slip arrival with voice off",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "upgrade",
      "title": "Replace retired spoken voice with subtle per-beat paper and table Foley",
      "evidence": [
        { "type": "screenshot", "ref": "benney/b2-room-your-move.png" },
        { "type": "screenshot", "ref": "final_step_48.png" }
      ],
      "current": "With robotic voice turned off, committing a move, receiving the buyer's reply, and sliding an evidence slip onto the table are completely silent until the final verdict tick.",
      "proposed": "Add three ultra-quiet synthesized Foley cues (40ms commit click, 60ms warm table tap on buyer reply, 50ms paper snap on evidence slip) tied to the existing sound switch, replacing spoken voice with crisp physical presence.",
      "benchmark": "Superhuman / Apple: restrained tactile micro-audio makes silent interfaces feel alive",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/sound.ts (Cue union), src/components/reveal/use-reveal.ts:111-122 (single soundAt trigger)",
      "confidence": "Medium"
    }
  ],
  "not_tested": [
    { "item": "PageSpeed Insights mobile D1 speed on dealmaster.tech", "reason": "External live host unreachable from VM; D1 outside Round 8 scope" },
    { "item": "Pillar 3 and Pillar 4 end-to-end live play", "reason": "Focused on Pillar 1 Meetings 1-2 live flow plus code inspection across all 87 paths" },
    { "item": "200% browser zoom and full screen-reader sweep", "reason": "Prioritized B1-B5 surface inventory, hierarchy, anchor, and prep flow" }
  ]
}
```
