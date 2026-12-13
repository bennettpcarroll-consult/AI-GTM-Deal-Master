# Round 10: Reviewer B (Antigravity)

### Verdict

Round 9 fixed the thread, yet four kits still collide underneath. The app ships 4 font families (Bricolage Grotesque and Newsreader are dead), 20 text sizes, 108 uppercase kickers, 10 paper hexes, 4 tab switchers, and 7 zero-caller components. On desktop, DealCard and Huddle cap copy at 736px inside a 1297px card—leaving 43% blank right void—while repeating four sentences verbatim and hiding every vertical's regulation profile.

### The system in one paragraph

One UI font (**Geist**, 400/500) across **6 roles** (`display` 48, `title` 28, `heading` 20, `body` 16, `meta` 13, plus `stage` 34 in **Instrument Serif** strictly for buyer speech on the table). One heading grammar: sentence-case title, at most one quiet context line per screen, zero kicker stacks. One **12-column grid** (`1280px` max, `24px` gutters; 1 col at `390px`) with **two surfaces** (`deep` canvas + flat `paper` cards; no cards-in-cards). One primitive per job: Segmented Control, Status Tag, Progress Track, Disclosure Row, Person Row. Neutral system owns hubs; lamplight and serif belong strictly to the live room.

### Mission control

Top of `/path` splits 8/4 on desktop. Left 8 cols: Account + tabular Deal Pulse (stage, verified signals, posture, deal value), next anchor (`title`), and one CTA (`Prep meeting N`). Right 4 cols: Veto blocker and active Rival pivot—eliminating the 43% void. Below: a 4-step horizontal milestone rail for the active pillar, then collapsed locked pillars.

### How intel nests

Directly beneath Mission Control sits one Segmented Control: **Competitive · Market · Regulation** (collapsed by default; expands in place).
- **Competitive:** Narrative + active rival pivot/ask; other rivals and sources in disclosures.
- **Market:** Cluster pricing + invoice units; threats in disclosures.
- **Regulation:** Vertical mandates; paper blockers in disclosures—unlocking unused data on all 12 verticals (87/87 paths). `/brief/*` redirects here.

### What retires

14 text roles, dead Bricolage and Newsreader fonts, 7 zero-caller components, 3 tab switchers, 3 badge primitives, 6 paper hexes, nested pillar-header boxes, and standalone `/brief/*` + `/briefing` detours.

### Bets ranked

1. **R10-B-001 (6-role Geist system):** Cut 20 sizes and 4 fonts to 6 roles; lock serif to buyer speech.
2. **R10-B-002 (12-col Mission Control):** Replace the 43%-empty DealCard and cards-in-cards with one 8/4 pulse + stakes grid.
3. **R10-B-003 (Nested 3-tab Intel):** Fold Competitive, Market, and Regulation behind one Deal-page toggle across all 87 paths.
4. **R10-B-004 (Half-size kit):** Unify switchers, tags, bars, and surfaces; delete 7 dead components.

### Kill a darling

Kill condensed serif on `DealCard` and `Huddle` anchors (`R10-B-001`). Mixing 32px serif with Geist on hubs causes the "50 fonts" feel; locking serif to buyer speech makes the room iconic.

### Steelman against my top bet

Cutting serif from hub anchors and folding three Brief pages inline (`R10-B-001`, `R10-B-003`) risks making `/path` feel like generic SaaS and hiding long battlecards when reps want a printable brief before a real call.

### What the other two will miss

- **Grok (A):** `Bricolage Grotesque` and `Newsreader` are 100% dead font payloads, and all 12 verticals already hold authored regulation profiles shown on zero screens (`R10-B-015`).
- **Claude (C):** `DealCard` and `Huddle` repeat the same four sentences verbatim back-to-back while both leave 43.3% of desktop card width blank (`R10-B-007`, `R10-B-008`).

### Predicted felt failures

1. **Cold hub austerity:** Stripping serif and warm paper from `/path` may feel slightly clinical beside the lamplit room until micro-spacing and portraits carry warmth.
2. **Collapsed-intel blindness:** Nesting Competitive, Market, and Regulation closed by default could let rushed players enter Meeting 1 without noticing Regulation exists.
3. **Horizontal trail wrap:** Putting 4 pillar steps in a desktop row may cramp longer Pillar 03 titles unless step labels cap at 3–4 words.

```json
{
  "reviewer": "B",
  "round": 10,
  "site": "https://dealmaster.tech",
  "date": "2026-12-13",
  "scorecard": [
    { "surface": "/path", "dimension": "D3", "score": 2.5, "why": "8 kickers, 12 text looks, no deal pulse strip, and verbatim repetition with Huddle undermine scanning.", "benchmark": "Linear: crisp cycle pulse with zero redundant headings" },
    { "surface": "/path", "dimension": "D5", "score": 2, "why": "Mixes Geist and condensed serif on one card, wastes 43.3% of desktop width, and nests bordered header cards inside white cards.", "benchmark": "Vercel: one Geist ramp, one grid, zero cards in cards" },
    { "surface": "/path", "dimension": "D6", "score": 3, "why": "Single Prep meeting CTA works, but Competitive, Market, and Regulation intel still force jumps to separate pages.", "benchmark": "Apple: expandable inline detail without breaking main flow" },
    { "surface": "/path", "dimension": "D9", "score": 2.5, "why": "43% dead right margin, left-pinned 1249px Start bar, and mobile Full brief clipped behind bottom nav feel unfinished.", "benchmark": "Things 3: balanced proportions across desktop and phone" },
    { "surface": "/path", "dimension": "D10", "score": 3, "why": "Anchor and veto stakes carry tension, dulled by flat vertical text walls and missing live deal pulse.", "benchmark": "Apple Fitness+: instant status pulse pulls you into action" },

    { "surface": "/brief", "dimension": "D3", "score": 2.5, "why": "13 distinct text looks across a flat vertical stack that omits narrative, rival pivot, and vertical regulation.", "benchmark": "Stripe docs: scannable hierarchy with progressive disclosure" },
    { "surface": "/brief", "dimension": "D5", "score": 2.5, "why": "Square dark-fill Brief tabs clash with the top header's glowing capsule and Rivals' card picker.", "benchmark": "Linear: one segmented control pattern across the entire product" },
    { "surface": "/brief", "dimension": "D6", "score": 2.5, "why": "Sitting behind Full brief splits deal context across three separate sub-routes disconnected from the Deal page.", "benchmark": "Superhuman: context expands in place beside the next action" },
    { "surface": "/brief", "dimension": "D9", "score": 3, "why": "Full-width 1295px lines stretch uncomfortably across desktop with uneven card spacing and duplicate veto portraits.", "benchmark": "Stripe: measured columns that never over-stretch text" },
    { "surface": "/brief", "dimension": "D10", "score": 2.5, "why": "Reads like a static CRM record rather than live competitive and regulatory intelligence.", "benchmark": "Gong: live deal intelligence tied directly to the next call" },

    { "surface": "/brief/pitch", "dimension": "D3", "score": 2, "why": "9 uppercase kickers in four competing colors (slate, teal, green, red) turn one short page into label noise.", "benchmark": "Apple: clean typography where weight and space replace labels" },
    { "surface": "/brief/pitch", "dimension": "D5", "score": 2, "why": "11 text looks plus 3 nested bordered proof cards inside a white card inside a grey canvas break surface rules.", "benchmark": "Linear: maximum one card level on canvas, zero nested boxes" },
    { "surface": "/brief/pitch", "dimension": "D6", "score": 2.5, "why": "Hides your strategic narrative and proof on a sibling tab away from both the Deal page and Rivals.", "benchmark": "Stripe: positioning and proof live together inside Competitive intel" },
    { "surface": "/brief/pitch", "dimension": "D9", "score": 2.5, "why": "Mixed accent border colors and four kicker hues make the page look assembled from separate templates.", "benchmark": "Vercel: disciplined monochrome hierarchy with one semantic accent" },
    { "surface": "/brief/pitch", "dimension": "D10", "score": 2.5, "why": "Static narrative bullets feel like onboarding slides rather than ammunition for today's call.", "benchmark": "Gong: proof points expand cleanly when preparing an objection" },

    { "surface": "/brief/rivals", "dimension": "D3", "score": 3, "why": "13 text looks and a flat 2x2 tinted grid dump attack, pivot, gap, and ask all at once.", "benchmark": "Stripe: active pivot leads; deeper comparison opens on demand" },
    { "surface": "/brief/rivals", "dimension": "D5", "score": 2.5, "why": "Introduces a third tab-picker style (5 bordered rival cards) and mixes red/green tinted quadrants.", "benchmark": "Linear: one switcher primitive and restrained semantic accents" },
    { "surface": "/brief/rivals", "dimension": "D6", "score": 2.5, "why": "Active deal rival sits two clicks from the Deal page and gives secondary rivals equal top-row prominence.", "benchmark": "Gong: active rival leads on the deal; others sit in a selector" },
    { "surface": "/brief/rivals", "dimension": "D9", "score": 3, "why": "Sharp copy and dated sources, weakened by cluttered badge styling and 9 nested icon boxes.", "benchmark": "Things 3: quiet rows with zero decorative icon frames" },
    { "surface": "/brief/rivals", "dimension": "D10", "score": 3, "why": "Copyable trap question and Counter-FUD drill link add pull once discovered, but remain buried off the Deal page.", "benchmark": "Disco Elysium: tactical intel is effortless to pull before acting" },

    { "surface": "/skills", "dimension": "D3", "score": 3, "why": "Stacks six distinct modules (Daily reps, President's Club, 5 trophies, accordion, equity chart, 6-axis, dossier) flat on one scroll.", "benchmark": "Apple Fitness+: calm overview with detail behind clean taps" },
    { "surface": "/skills", "dimension": "D5", "score": 2, "why": "Blends warm parchment, dashed trophy cards, monochrome accordion rows, and print dossier chrome from four eras.", "benchmark": "Vercel: every hub module shares one surface and spacing grammar" },
    { "surface": "/skills", "dimension": "D6", "score": 3.5, "why": "Clear Daily reps action and expandable skill talk tracks, though deep analytics compete for equal weight.", "benchmark": "Duolingo: clear daily action above quiet mastery progress" },
    { "surface": "/skills", "dimension": "D9", "score": 3, "why": "Editorial ink-and-wash trophy art looks bespoke, undercut by mismatched borders and 11 text styles.", "benchmark": "Apple: cohesive framing lets custom artwork shine" },
    { "surface": "/skills", "dimension": "D10", "score": 3, "why": "Trophies and daily reps create return pull once unlocked; fresh empty state feels dense before play.", "benchmark": "Duolingo: progressive reveal keeps fresh views focused" },

    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D3", "score": 2.5, "why": "Repeats DealCard's exact four sentences (anchor, narrative, veto reason, rival pivot) verbatim seconds after the player read them.", "benchmark": "Superhuman: never repeat the previous screen's copy verbatim" },
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D5", "score": 2.5, "why": "11 text looks and 43.3% dead empty right half (736px text inside 1297px card) leave desktop off-balance.", "benchmark": "Linear: balanced two-column composition across the full frame" },
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D6", "score": 4, "why": "Unselected two-card pick unlocking Walk in feels crisp and prevents accidental click-through.", "benchmark": "Superhuman: one deliberate choice, Enter to advance" },
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D9", "score": 3.5, "why": "Warm paper and buyer faces look cohesive, held back by lopsided desktop layout and mixed serif/sans sizes.", "benchmark": "Things 3: quiet visual equilibrium across the entire frame" },
    { "surface": "/room/[tier]/[mode]#brief", "dimension": "D10", "score": 3.5, "why": "In-character RVP and SE voices add strong hallway atmosphere once verbatim DealCard echo is trimmed.", "benchmark": "Mass Effect: squad huddle adds new tactical framing, never a recap" }
  ],
  "findings": [
    {
      "id": "R10-B-001",
      "surface": "/path",
      "state": "type scale and font families across every hub, huddle, room, and debrief",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "bet",
      "title": "Collapse 20 text sizes into 6 Geist roles plus spoken serif",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" },
        { "type": "metric", "ref": "final_step_42.png", "metric": { "name": "distinct_text_looks_on_debrief", "value": 15, "unit": "styles", "tool": "Chrome DevTools" } }
      ],
      "current": "The app loads 4 fonts (two unused: Bricolage Grotesque and Newsreader), defines 20 font sizes, renders 11–15 distinct looks per screen, and mixes serif into hub cards.",
      "proposed": "Standardize all UI on Geist across 6 roles (display, title, heading, body, meta, plus stage in Instrument Serif strictly for the buyer's spoken line on the table). Removes 14 text roles, 2 dead font payloads, and all serif leakage on hubs and anchors.",
      "benchmark": "Vercel / Apple: one crisp sans ramp of 5–6 roles with zero competing display faces",
      "impact": 3,
      "effort": "M",
      "scope": "every surface of this kind",
      "guardrail": "challenge:G03",
      "challenge_case": "Measured: 20 named sizes render 12–15 distinct looks per screen while Bricolage Grotesque and Newsreader load dead across all routes (0 app-UI uses). Benchmark: Vercel Geist single-family system. Trial: collapse tokens to 6 Geist roles + table-only serif across all hubs and rooms; verify zero visual regressions and lower font transfer.",
      "bet": {
        "thesis": "Cutting 20 overlapping roles and 4 font families down to 6 Geist roles plus one spoken table serif instantly eliminates the Frankenstein feel across every single screen.",
        "synergy": "Simplifies every design-system token, drops dead font payloads on every route, and makes Instrument Serif in the live room feel deliberate rather than accidental.",
        "trial": "Map all 20 legacy roles onto the 6 new roles in tokens and update every hub, huddle, room, and debrief in one pass.",
        "kill_metric": "Distinct computed text looks per screen remain above 6 on any hub."
      },
      "code_ref": "src/lib/tokens.ts:117-146 (20 TYPE/HERO roles), src/app/layout.tsx:3,34 (dead Bricolage + Newsreader), tailwind.config.ts:47-51, src/app/globals.css:23-39",
      "confidence": "High"
    },
    {
      "id": "R10-B-002",
      "surface": "/path",
      "state": "Deal page desktop layout at 1440px and mobile layout at 390px",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "bet",
      "title": "Reflow Deal Mission Control onto one 12-column full-width grid",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" },
        { "type": "metric", "ref": "final_step_42.png", "metric": { "name": "deal_card_empty_right_width_pct", "value": 43.3, "unit": "%", "tool": "Chrome DevTools" } }
      ],
      "current": "The Deal card stretches 1297px wide while capping every inner block to 736px on the left, leaving 561px (43.3%) of blank dead space on the right half.",
      "proposed": "Adopt one 12-column grid inside 1280px (24px gutters; single column at 390px): Mission Control splits 8 cols left (account, live pulse strip, anchor, primary CTA) and 4 cols right (veto blocker and active rival pivot). Removes 43% empty void and flat vertical piling.",
      "benchmark": "Linear: full-frame 12-column cycle overview with zero dead right-hand gutters",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "Giving the Deal page a real 8/4 Mission Control grid turns an empty left-indented card into an executive cockpit without stretching any line past comfortable reading length.",
        "synergy": "Uses the exact existing DealCard data (position, anchor, forecast, veto, rival) plus the same 12-column rule across Huddle, Skills, and Settings.",
        "trial": "Ship the 12-column 8/4 Mission Control grid on /path across all 87 paths and measure viewport utilization at 1440 and fold height at 390.",
        "kill_metric": "Mobile Deal card still exceeds 540px or clips any primary action behind the bottom bar."
      },
      "code_ref": "src/components/deal-card.tsx:79-138 (`max-w-stage` inside full-width `path-grid`), src/app/globals.css:95-97, src/lib/tokens.ts:203-232",
      "confidence": "High"
    },
    {
      "id": "R10-B-003",
      "surface": "/path",
      "state": "Competitive, Market, and Regulation intelligence on the Deal page",
      "viewport": "both",
      "persona": "P3",
      "dimension": "D6",
      "kind": "bet",
      "title": "Nest Competitive, Market, and Regulation intel behind one Deal-page control",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" },
        { "type": "metric", "ref": "https://dealmaster.tech/brief", "metric": { "name": "verticals_with_unused_regulation_data", "value": 12, "unit": "of 12 verticals", "tool": "Chrome DevTools" } }
      ],
      "current": "Full brief sends players to three flat sub-pages (Account, Pitch, Rivals) with 17 kickers, Market briefing hides behind another detour, and all 12 verticals' regulatory profiles never render anywhere.",
      "proposed": "Place one Segmented Control directly below Mission Control (Competitive · Market · Regulation), collapsed to a one-line pulse until toggled; each view shows 2–3 core facts first and nests proof, other rivals, and paper blockers in disclosures. Retires the 3 flat Brief sub-pages.",
      "benchmark": "Apple / Stripe: layered progressive disclosure keeps one screen calm while putting deep intel one tap away",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "Uniting Competitive, Market, and Regulation under one inline Deal-page toggle eliminates multi-tab hunting and unlocks rich regulatory intelligence already authored across all 87 paths.",
        "synergy": "Draws 100% from existing competition, cluster pricing/threats, and vertical regulatory_and_risk_profile + paper_process_blockers data while retiring three fragmented Brief routes.",
        "trial": "Replace the Full brief jump with the inline 3-view intel toggle on /path across all 87 paths (redirecting /brief/* to /path#intel).",
        "kill_metric": "Share of players opening at least one intel view before Meeting 1 drops below 30%."
      },
      "code_ref": "curriculum/verticals/*.json (`regulatory_and_risk_profile`, `paper_process_blockers`), curriculum/clusters/*.json (`pricing_unit`, `core_competitive_threats`), src/app/brief/{page,pitch/page,rivals/page}.tsx",
      "confidence": "High"
    },
    {
      "id": "R10-B-004",
      "surface": "/path",
      "state": "shared component kit across Deal, Brief, Skills, Settings, and Room",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "bet",
      "title": "Cut the component kit in half and retire 7 dead legacy components",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" },
        { "type": "metric", "ref": "https://dealmaster.tech/skills", "metric": { "name": "zero_caller_legacy_components", "value": 7, "unit": "components", "tool": "Chrome DevTools" } }
      ],
      "current": "The codebase carries 7 zero-caller legacy components, 4 competing tab switchers, 4 badge primitives, 3 progress bars, and 10 near-identical paper hexes—producing mismatched UI across screens.",
      "proposed": "Delete all 7 orphaned legacy components and collapse duplicates to one primitive per job: one Segmented Control, one Status Tag, one Progress Track, one Disclosure Row, and 4 surface tones (deep, paper, stage, table). Cuts UI surface/control variants by over 50%.",
      "benchmark": "Vercel Geist UI: tiny orthogonal component kit where every screen shares identical building blocks",
      "impact": 3,
      "effort": "M",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "bet": {
        "thesis": "Deleting dead components and enforcing one primitive per job stops Frankenstein drift permanently so new features can only compose from the single house kit.",
        "synergy": "Shrinks bundle weight, reduces token surface area in CI gates, and unifies Deal, Skills, Settings, and Room drawers automatically.",
        "trial": "Delete the 7 unused components and replace the 4 switchers, 4 badges, and 3 progress bars with one canonical primitive each.",
        "kill_metric": "More than one tab switcher, badge style, or progress bar variant survives a codebase grep."
      },
      "code_ref": "Dead: DealAwardPlaque, PresidentsClubVault, PrimaryInkButton, ListGroup (src/components/ui.tsx), seller-dossier-hero.tsx, skill-medallion-grid.tsx, mastery-radar.tsx; dupes: brief-tabs.tsx, segmented-progress-bar.tsx, veto-badge.tsx",
      "confidence": "High"
    },
    {
      "id": "R10-B-005",
      "surface": "/brief/pitch",
      "state": "heading and uppercase kicker stacks across hubs and Brief pages",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Enforce one heading grammar and cut 108 kickers to one per screen",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" },
        { "type": "metric", "ref": "https://dealmaster.tech/brief/pitch", "metric": { "name": "uppercase_kickers_on_brief_pitch", "value": 9, "unit": "kickers", "tool": "Chrome DevTools" } }
      ],
      "current": "The app scatters 108 uppercase kickers (9 on Brief Pitch alone in four different colors: slate, teal, green, red; 8 on Deal), turning hierarchy into competing micro-labels.",
      "proposed": "Allow at most one quiet sentence-case context line per screen above the page title, replace card kickers with crisp sentence-case heading/meta roles, and ban colored uppercase eyebrows. Removes 80+ uppercase kickers across hubs.",
      "benchmark": "Apple / Things 3: clean sentence-case titles carry hierarchy without screaming uppercase labels",
      "impact": 3,
      "effort": "S",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "code_ref": "108 `t-label` usages across src/; worst: src/app/brief/pitch/page.tsx (9 rendered), src/app/path/page.tsx (8 rendered), src/app/brief/rivals/page.tsx (4)",
      "confidence": "High"
    },
    {
      "id": "R10-B-006",
      "surface": "/path",
      "state": "Pillar 01 active card on Deal page and proof section on Brief Pitch",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Eliminate cards-in-cards across Deal pillars and Pitch proof rows",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" },
        { "type": "metric", "ref": "https://dealmaster.tech/brief/pitch", "metric": { "name": "nested_bordered_cards_on_pitch", "value": 3, "unit": "cards", "tool": "Chrome DevTools" } }
      ],
      "current": "Pillar 01 nests a bordered header card and bordered Start row inside a white card on grey; Pitch nests 3 bordered proof cards inside a white card.",
      "proposed": "Enforce one surface rule: maximum one bordered paper card above the deep canvas—replace nested inner boxes with hairline dividers and quiet spacing. Removes double borders and thick left accent bars on Path and Pitch.",
      "benchmark": "Linear: flat hairline sections inside one surface, never a card inside a card",
      "impact": 3,
      "effort": "S",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "code_ref": "src/app/path/page.tsx:217-240 (header rounded-panel border inside section rounded-card), src/app/brief/pitch/page.tsx:90-95 (FieldSignalCard inside rounded-card)",
      "confidence": "High"
    },
    {
      "id": "R10-B-007",
      "surface": "/room/[tier]/[mode]",
      "state": "transition from Deal page to Meeting 1 Huddle",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Stop Huddle from repeating Deal Card's exact four sentences verbatim",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" },
        { "type": "quote", "ref": "https://dealmaster.tech/room/1/drill-1", "quote": "Sell reliability on real work: the model engineers pick for agents, bought through the cloud commit the customer already has." }
      ],
      "current": "Deal Card and Huddle now print the exact same four sentences verbatim back-to-back (anchor, position narrative, veto blocker reason, and rival pivot) across consecutive clicks.",
      "proposed": "Let Mission Control on the Deal page own the position, pulse, and veto/rival summary, while Huddle opens tightly on the buyer seats, any carried-over guarded memory, and the SE's tactical question + two plays. Cuts ~65 redundant words on entry.",
      "benchmark": "Superhuman: consecutive screens advance the thought rather than re-printing the previous card",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/deal-card.tsx:85-124 duplicated verbatim in src/components/room-session.tsx:685-696",
      "confidence": "High"
    },
    {
      "id": "R10-B-008",
      "surface": "/room/[tier]/[mode]",
      "state": "Huddle layout at 1440px desktop",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Eliminate the 43% empty right void on the desktop Huddle card",
      "evidence": [
        { "type": "metric", "ref": "https://dealmaster.tech/room/1/drill-1", "metric": { "name": "huddle_empty_right_width_pct", "value": 43.3, "unit": "%", "tool": "Chrome DevTools" } }
      ],
      "current": "The desktop Huddle stretches 1297px across the frame while capping its headline, team lines, and two-option radio grid to 736px on the left, leaving 561px empty.",
      "proposed": "Apply the same 12-column grid to Huddle on desktop (or center a balanced 8/4 composition: anchor + SE decision left 8 cols, buyer seat cards & stakes right 4 cols), removing the separate full-width buyer strip above and filling the frame cleanly.",
      "benchmark": "Linear: centered or two-column dialogs never pin narrow copy to the far left of a 1297px box",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/reveal/huddle.tsx:58-98 (`max-w-stage` inside full-width `lit-set` section)",
      "confidence": "High"
    },
    {
      "id": "R10-B-009",
      "surface": "/path",
      "state": "active Pillar 01 step trail below Mission Control at 1440px",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D5",
      "kind": "upgrade",
      "title": "Replace Path's 1249px left-pinned step bar with a horizontal milestone rail",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" }
      ],
      "current": "Under Mission Control, Pillar 01 stretches a single 1249px-wide highlighted Start bar whose 28-character title sits on the far left with 82% empty background across the row.",
      "proposed": "Render the active pillar's 4 steps (3 meetings + Recap) as a crisp 4-column horizontal milestone row on desktop (stacking cleanly on 390px) directly under Mission Control, removing the oversized full-width vertical bar and bringing locked pillars into view.",
      "benchmark": "Stripe / Linear: multi-step progress tracks run horizontally across desktop width",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/app/path/page.tsx:128-176 (`ol.flex-col` full-width `path-node-lit` row)",
      "confidence": "High"
    },
    {
      "id": "R10-B-010",
      "surface": "/brief",
      "state": "segmented switchers across top nav, Brief tabs, Rivals picker, and Brief sheet",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Unify four competing tab and segmented switcher designs into one control",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" },
        { "type": "url", "ref": "https://dealmaster.tech/brief/rivals" }
      ],
      "current": "The app uses four mismatched switchers: an emerald-glow top pill capsule, a squared dark-fill Brief tab bar, five bordered Rivals tiles, and solid-fill sheet pills.",
      "proposed": "Replace all four switchers with one canonical Segmented Control (recessed deep track, crisp paper active thumb, hairline shadow, no colored glow) used identically in top nav, Deal Intel toggle, and room drawers. Retires 3 one-off tab styles.",
      "benchmark": "Apple macOS / Linear: one universal segmented control across every bar and panel",
      "impact": 3,
      "effort": "S",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "code_ref": "src/app/globals.css:74-93 (.nav-capsule emerald glow), src/components/brief/brief-tabs.tsx, src/app/brief/rivals/page.tsx:107-133, src/components/brief/brief-sheet.tsx:91-118",
      "confidence": "High"
    },
    {
      "id": "R10-B-011",
      "surface": "/path",
      "state": "Deal page at 390x844 phone viewport post-Meeting 1",
      "viewport": "390",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Prevent mobile Deal card from pushing secondary actions behind bottom nav",
      "evidence": [
        { "type": "metric", "ref": "https://dealmaster.tech/path", "metric": { "name": "mobile_deal_card_height_px", "value": 689, "unit": "px", "tool": "Chrome DevTools" } }
      ],
      "current": "At 390x844 post-Meeting 1, the Deal card grows to 689px tall (y=148 to 837), leaving the secondary Full brief button hidden behind the fixed 67px bottom navigation bar.",
      "proposed": "Tighten mobile Mission Control by collapsing the veto reason and rival pivot into the nested Intel control and removing the redundant Full brief button, cutting mobile Deal card height under 420px so Mission Control and Step 1 fit cleanly above the fold.",
      "benchmark": "Apple iOS: primary card and action never collide with the fixed bottom tab bar",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/deal-card.tsx:79-138 (`688.75px` tall at 390x844 vs fixed bottom nav at `y=777..844`)",
      "confidence": "High"
    },
    {
      "id": "R10-B-012",
      "surface": "/path",
      "state": "visual boundary between Deal/Skills hubs and the lamplit room stage",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "upgrade",
      "title": "Set one crisp boundary between neutral hub system and lamplit room art",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" }
      ],
      "current": "Warm lamplight and serif bleed half-heartedly onto the Deal card and Up Next bar while the pillar right beneath stays cold white, creating an accidental two-product clash.",
      "proposed": "Keep all hub surfaces (Deal, Skills, Settings) strictly on the clean neutral system (paper on deep, Geist only) and reserve warm lamplight, wood grain, and Instrument Serif exclusively for the live boardroom experience (Huddle, Room, Debrief plates). Cuts surface token drift.",
      "benchmark": "Linear + Disco Elysium: neutral precision workspace outside; rich theatrical stage once you walk in",
      "impact": 2,
      "effort": "S",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "code_ref": "src/components/deal-card.tsx:79 (`lit-set` + `font-serif`), src/app/path/page.tsx:139 (`path-node-lit`), src/app/skills/page.tsx:185 (`paper-note`)",
      "confidence": "High"
    },
    {
      "id": "R10-B-013",
      "surface": "/skills",
      "state": "Skills hub full page at 1440px and 390px",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Unify Skills onto the 12-column grid and fold deep diagnostics into disclosures",
      "evidence": [
        { "type": "url", "ref": "https://dealmaster.tech/skills" },
        { "type": "metric", "ref": "https://dealmaster.tech/skills", "metric": { "name": "distinct_text_looks_on_skills", "value": 11, "unit": "styles", "tool": "Chrome DevTools" } }
      ],
      "current": "Skills stacks six visually disparate modules (parchment President's Club, dashed trophy tiles, monochrome accordion, equity curve, 6-axis chart, print dossier) with 11 text styles on one flat scroll.",
      "proposed": "Align Skills to the 12-column grid (Daily reps + President's Club top 8/4, Trophy Shelf + Skill Accordion below) on one paper-on-deep kit, and fold Equity Curve, 6-Axis Diagnostic, and Dossier export inside clean disclosures. Removes 3 competing visual styles.",
      "benchmark": "Apple Fitness+: calm summary top, interactive shelf below, deep diagnostics one tap away",
      "impact": 2,
      "effort": "M",
      "scope": "this surface",
      "guardrail": "clear",
      "code_ref": "src/app/skills/page.tsx:175-475 (6 stacked modules with mixed `paper-note`, `dashed`, `award-vault-gold`, and chart styles)",
      "confidence": "High"
    },
    {
      "id": "R10-B-014",
      "surface": "/path",
      "state": "top of Deal page before and after Meeting 1",
      "viewport": "both",
      "persona": "P6",
      "dimension": "D3",
      "kind": "upgrade",
      "title": "Add a four-metric Deal Pulse row inside Mission Control",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" }
      ],
      "current": "The Deal page hides forecast stage until at least one signal verifies, shows zero signal ratio or guarded-buyer count on the card, and tucks status behind header popovers.",
      "proposed": "Render one compact tabular Deal Pulse strip at the top of Mission Control (Stage · Signals verified · Room posture · Deal value when present) using existing forecast and session data, retiring the duplicate header forecast button. Answers deal status in two seconds.",
      "benchmark": "Linear: four compact tabular status metrics anchor the top of every project overview",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/deal-card.tsx:79-89, src/components/app-shell.tsx:171-183 (`forecast.verified > 0` hides stage on fresh path)",
      "confidence": "High"
    },
    {
      "id": "R10-B-015",
      "surface": "/brief",
      "state": "vertical regulatory frameworks and paper-process blockers across all 87 paths",
      "viewport": "both",
      "persona": "P3",
      "dimension": "D6",
      "kind": "fix",
      "title": "Surface authored Regulation and paper-process blockers on every path",
      "evidence": [
        { "type": "metric", "ref": "https://dealmaster.tech/brief", "metric": { "name": "verticals_missing_regulation_ui", "value": 12, "unit": "of 12 verticals", "tool": "Chrome DevTools" } }
      ],
      "current": "All 12 verticals carry specific regulatory mandates (APRA CPS 230, HIPAA/BAA, Privacy Act, ACCC Code, ICT accreditation) and legal blockers, yet zero screens display them.",
      "proposed": "Feed each vertical's regulatory frameworks and dominant friction into the Deal page's Regulation intel tab first, with paper-process blockers nested in a clean disclosure—giving enterprise sellers immediate compliance fluency with zero extra curriculum work.",
      "benchmark": "Gong: industry compliance gates sit one toggle from the active deal",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "curriculum/verticals/*.json (`regulatory_and_risk_profile`, `paper_process_blockers`, `dominant_friction`) — 0 UI callers in src/",
      "confidence": "High"
    },
    {
      "id": "R10-B-016",
      "surface": "/brief",
      "state": "Market briefing link buried under Brief Account",
      "viewport": "both",
      "persona": "P6",
      "dimension": "D6",
      "kind": "fix",
      "title": "Fold Market dynamics into the Deal page's Market intel tab",
      "evidence": [
        { "type": "url", "ref": "https://dealmaster.tech/brief" },
        { "type": "url", "ref": "https://dealmaster.tech/briefing" }
      ],
      "current": "Market dynamics live behind a hidden link under Brief Account that launches a 5-screen standalone slideshow, disconnected from the deal's pricing and competitive dynamics.",
      "proposed": "Surface the cluster's pricing model and invoice units directly inside the Deal page's nested Market intel tab, with core category threats and field proof folded in disclosures—retiring the 5-screen slideshow detour from the main deal journey.",
      "benchmark": "Stripe: commercial model and pricing units read in one concise inline tab",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "curriculum/clusters/*.json (`pricing_unit`, `core_competitive_threats`), src/app/briefing/page.tsx",
      "confidence": "High"
    },
    {
      "id": "R10-B-017",
      "surface": "/brief/rivals",
      "state": "competitive battlecards on Brief Rivals",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Declutter Rivals from a 5-tile flat grid into active-rival focus plus disclosures",
      "evidence": [
        { "type": "url", "ref": "https://dealmaster.tech/brief/rivals" },
        { "type": "metric", "ref": "https://dealmaster.tech/brief/rivals", "metric": { "name": "distinct_text_looks_on_rivals", "value": 13, "unit": "styles", "tool": "Chrome DevTools" } }
      ],
      "current": "Rivals renders 5 equal-weight rival picker tiles, 13 text styles, red/green background quadrants, and 9 nested logo boxes before reaching the copyable trap question.",
      "proposed": "Lead the Competitive intel view with only the active deal rival's pivot and copyable ask on neutral paper, moving other rivals into a compact inline dropdown and attack/gap/cited sources into disclosures. Removes the 5-tile grid and tinted quadrants.",
      "benchmark": "Linear: active context owns the view; secondary comparisons stay tucked in one selector",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/app/brief/rivals/page.tsx:107-216 (5-card tablist + 2x2 tinted quadrants)",
      "confidence": "High"
    },
    {
      "id": "R10-B-018",
      "surface": "/room/[tier]/[mode]",
      "state": "Debrief screen after completing a meeting at 1440px",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Trim Debrief from 15 distinct text looks to 4 system roles",
      "evidence": [
        { "type": "metric", "ref": "https://dealmaster.tech/room/1/drill-1", "metric": { "name": "distinct_text_looks_on_debrief", "value": 15, "unit": "styles", "tool": "Chrome DevTools" } }
      ],
      "current": "Debrief renders 15 distinct text looks—the highest on any screen—combining 56px verdict, 64px score, 22px Instrument Serif answer, 17px stats, 16px quotes, 14px notes, and 12px uppercase kickers.",
      "proposed": "Map Debrief cleanly onto 4 roles of the unified Geist ramp (display for headline/score, heading for anchor answer, body for quotes and follow-up, meta for metric labels and chips), removing Instrument Serif from the summary text. Cuts 11 superfluous text looks.",
      "benchmark": "Apple Fitness+: unmistakable 3-to-4-size summary hierarchy you would screenshot",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/room-session.tsx:1859-2010 (t-display 56px, t-stat 64px, font-serif t-heading 22px, t-item, t-body, t-small, t-chip, t-label)",
      "confidence": "High"
    },
    {
      "id": "R10-B-019",
      "surface": "/path",
      "state": "primary action row inside Deal Mission Control",
      "viewport": "both",
      "persona": "P6",
      "dimension": "D6",
      "kind": "fix",
      "title": "Retire Full brief button once inline Intel sits on Deal",
      "evidence": [
        { "type": "screenshot", "ref": "final_step_42.png" }
      ],
      "current": "Deal Card places a secondary Full brief button beside Prep meeting 1 that jumps away to three flat Brief routes, competing with the one primary action.",
      "proposed": "Remove the Full brief button from Mission Control once Competitive, Market, and Regulation expand in place directly underneath, leaving Prep meeting N as the unmistakable single action on the Deal card. Removes one redundant route exit.",
      "benchmark": "Superhuman: one primary action on the focal card; supporting intel toggles quietly below",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "code_ref": "src/components/deal-card.tsx:133-135 (`Full brief` link to `/brief`)",
      "confidence": "High"
    }
  ],
  "not_tested": [
    { "item": "PageSpeed Insights mobile D1 speed on dealmaster.tech", "reason": "External live host unreachable from VM; D1 outside Round 10 scope" },
    { "item": "Pillar 2 through Pillar 4 live play and Final Review", "reason": "Focused on B1–B6 design-system inventory, Mission Control, and nested Intel across all 87 paths" },
    { "item": "200% browser zoom and full WCAG keyboard sweep", "reason": "Prioritized type scale, heading grammar, grid, component kit, and Deal page IA" }
  ]
}
```
