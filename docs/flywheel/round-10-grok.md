# Round 10, Reviewer A (Grok): one system, mission control first

## Verdict
Benney is right: four kits glued together. At 1440 I counted 13 font sizes, two families and 10 to 16 text looks per screen, four sizes within a pixel (15.99, 16, 16.99, 17px). Pitch carries nine uppercase kickers. My eye hit the 31.94px wordmark before the same-size goal line.

## The system in one paragraph
Six type roles: stat, title, heading, body, small, label. Serif only for the buyer's words. Sentence-case labels, no kickers. One segmented control, one card level per view, one left rail, a three-column grid at 1440. Today the mission-control and huddle cards leave 497px and 496px (40%) empty on the right, on both paths.

## Mission control
I scored it 2/3 at 1440 and 2/3 at 390. The next goal and the veto seat read without scrolling. Where the deal stands does not: the debrief says "Deal · Pipeline" and "43%", but the Deal page still says "MEETING 1 · DEAL INSPECTOR". On a phone, "Retry meeting 1" sits under the tab bar at 767px. The F1 pit wall would put three readouts in one row here: Position, Must leave with, Can kill it.

## How intel nests
From the Deal page, the rival pivot takes 0 taps and the full battlecard takes 2. Market threats take 5 taps and 14 kickers, ending on screen 4 of a five-screen slideshow. I found no screen that names the regulation that bites: Banking only says "re-validation for regulated teams". Intel should be one control under mission control: Rivals, Market, Regulation, each a headline that opens in place.

## What retires
- The uppercase kicker family.
- The Brief's three page tabs and the five-screen market briefing.
- The 10px, 16px, 16.99px, 17px, 17.97px, 35.87px and 55.77px sizes.
- The serif on goal lines and cast names.
- The black-filled tab segment and the rival tile picker.
- The tinted rival quadrants.

## Bets ranked
1. R10-A-001, halve the type ramp (challenge:G03).
2. R10-A-002, a pit-wall strip at the top of the Deal page.
3. R10-A-003, one intel drawer that replaces the Brief pages and the briefing.

## Kill a darling
R10-A-004: retire the uppercase kicker. It is the system's most-used ornament and its biggest source of noise. Debrief has eight kickers above the fold and Pitch has nine.

## Steelman against my top bet
Six roles may flatten the drama. The serif goal line is what makes the huddle feel like a briefing room and not a form, and the debrief's 64px score is a moment people would screenshot. Cutting both could trade "dog's breakfast" for "beige". The trial must protect one signature moment.

## What the other two will miss
Antigravity: on Sierra × Healthcare the huddle names Malcolm as Chief Medical Officer, while the Deal page says Farah.
Claude: the empty 40% of the card is invisible in code. Only a screenshot at 1440 shows it.

## Tests for the system
At 1440 and 390, no screen shows more than six text looks or any uppercase label.
At 1440, mission control's content reaches the card's right rail, with no empty band wider than one column.
From the Deal page, rival, market and regulation each open in one tap without leaving the page.

```json
{
  "reviewer": "A",
  "round": 10,
  "site": "https://dealmaster.tech",
  "date": "2026-12-13",
  "scorecard": [
    {
      "surface": "/path",
      "dimension": "D3",
      "score": 2.5,
      "why": "Goal, veto and rival read in five seconds, but stage and score are missing and the pitch line repeats the huddle.",
      "benchmark": "Linear cycle view"
    },
    {
      "surface": "/path",
      "dimension": "D5",
      "score": 2,
      "why": "14 text looks, two families, 7 sizes; wordmark equals the 31.94px goal headline.",
      "benchmark": "Vercel Geist"
    },
    {
      "surface": "/path",
      "dimension": "D6",
      "score": 3,
      "why": "One primary action under the goal; at 390 it sits under the tab bar at 767px.",
      "benchmark": "Duolingo home"
    },
    {
      "surface": "/path",
      "dimension": "D9",
      "score": 2,
      "why": "40% of the card (497px) empty at 1440; glow is the only object on the right.",
      "benchmark": "Stripe Dashboard"
    },
    {
      "surface": "/path",
      "dimension": "D10",
      "score": 2.5,
      "why": "Last-meeting verdict appears, but no stage, trust or pulse changes after a 43% meeting.",
      "benchmark": "Apple Fitness summary"
    },
    {
      "surface": "/brief",
      "dimension": "D3",
      "score": 3,
      "why": "Account card is clear: who can stop it and main rival side by side; regulation absent.",
      "benchmark": "Stripe docs"
    },
    {
      "surface": "/brief",
      "dimension": "D5",
      "score": 2.5,
      "why": "13 text looks, 15 left edges, black-filled tabs unlike hub nav.",
      "benchmark": "Apple iOS segmented control"
    },
    {
      "surface": "/brief",
      "dimension": "D6",
      "score": 2,
      "why": "Not in the hub nav; reached via \"Full brief\"; market is a separate five-screen flow.",
      "benchmark": "Bloomberg function keys"
    },
    {
      "surface": "/brief",
      "dimension": "D9",
      "score": 2.5,
      "why": "Clean cards but four uppercase kickers and a duplicated \"Why they can stop it\" row.",
      "benchmark": "Linear"
    },
    {
      "surface": "/brief",
      "dimension": "D10",
      "score": 1.5,
      "why": "Static reference page; nothing reflects what happened in meeting 1.",
      "benchmark": "Football Manager scout report"
    },
    {
      "surface": "/brief/pitch",
      "dimension": "D3",
      "score": 2,
      "why": "Nine kickers for three ideas; proof cards and loose links in two formats.",
      "benchmark": "Stripe docs"
    },
    {
      "surface": "/brief/pitch",
      "dimension": "D5",
      "score": 2,
      "why": "Seven text colours, teal and green kickers used as decoration.",
      "benchmark": "Stripe"
    },
    {
      "surface": "/brief/pitch",
      "dimension": "D6",
      "score": 2,
      "why": "Pitch duplicates the Deal page line; no route back into the deal from here.",
      "benchmark": "Superhuman"
    },
    {
      "surface": "/brief/pitch",
      "dimension": "D9",
      "score": 2,
      "why": "Orphan proof card leaves a half-empty grid row; loose source lines below cards.",
      "benchmark": "Things 3"
    },
    {
      "surface": "/brief/pitch",
      "dimension": "D10",
      "score": 1.5,
      "why": "Reads as a library page, not a live deal.",
      "benchmark": "Apple Fitness+"
    },
    {
      "surface": "/brief/rivals",
      "dimension": "D3",
      "score": 3,
      "why": "Pivot and ask are crisp; four quadrants compete for the first look.",
      "benchmark": "Linear issue view"
    },
    {
      "surface": "/brief/rivals",
      "dimension": "D5",
      "score": 2,
      "why": "14 looks, 23 left edges, pink and green tinted quadrants.",
      "benchmark": "Vercel Geist"
    },
    {
      "surface": "/brief/rivals",
      "dimension": "D6",
      "score": 2.5,
      "why": "Battlecard two taps from Deal; \"Practice in deal →\" detours to the room.",
      "benchmark": "Bloomberg"
    },
    {
      "surface": "/brief/rivals",
      "dimension": "D9",
      "score": 2.5,
      "why": "Tile picker plus tabs plus header is three switches on one screen.",
      "benchmark": "Apple iOS"
    },
    {
      "surface": "/brief/rivals",
      "dimension": "D10",
      "score": 2,
      "why": "Rival never reacts to deal state; same card before and after meeting 1.",
      "benchmark": "Football Manager opposition report"
    },
    {
      "surface": "/skills",
      "dimension": "D3",
      "score": 2.5,
      "why": "Three card levels before the first skill; empty-state card says one sentence.",
      "benchmark": "Things 3"
    },
    {
      "surface": "/skills",
      "dimension": "D5",
      "score": 2.5,
      "why": "13 looks, 21 left edges above the fold; 16px used only for \"Not started\".",
      "benchmark": "Vercel Geist"
    },
    {
      "surface": "/skills",
      "dimension": "D6",
      "score": 2.5,
      "why": "Practice links go into drills, but the link to the deal is unclear.",
      "benchmark": "Duolingo skill tree"
    },
    {
      "surface": "/skills",
      "dimension": "D9",
      "score": 2.5,
      "why": "Trophy art is crisp; tiles and cards from different families.",
      "benchmark": "Apple Fitness awards"
    },
    {
      "surface": "/skills",
      "dimension": "D10",
      "score": 2,
      "why": "Trophies all greyed; nothing moves after a played meeting.",
      "benchmark": "Apple Fitness awards"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D3",
      "score": 3,
      "why": "Goal headline lands first; pitch and pivot repeat the Deal page verbatim.",
      "benchmark": "Stripe"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D5",
      "score": 3,
      "why": "10 to 11 looks, only one kicker; serif cast names differ from Deal.",
      "benchmark": "Linear"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D6",
      "score": 3.5,
      "why": "Two openers and one Walk in; healthcare cast names contradict the Deal page.",
      "benchmark": "Superhuman onboarding"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D9",
      "score": 2.5,
      "why": "40% of the card empty at 1440; disabled keycap unreadable.",
      "benchmark": "Apple"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D10",
      "score": 3,
      "why": "Marcus and Meera speak as a team and react to the last meeting.",
      "benchmark": "Disco Elysium party banter"
    }
  ],
  "findings": [
    {
      "id": "R10-A-001",
      "scope": "every path",
      "guardrail": "challenge:G03",
      "confidence": "High",
      "effort": "M",
      "surface": "/path",
      "state": "fresh start and after meeting 1, every hub and room screen",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "bet",
      "title": "Halve the type ramp: six roles, serif only for buyers' words",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-11.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-09.png"
        },
        {
          "type": "metric",
          "name": "distinct rendered font sizes across eight surfaces at 1440",
          "value": 13,
          "unit": "sizes",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        },
        {
          "type": "metric",
          "name": "sizes within 1px of each other (15.99, 16, 16.99, 17px)",
          "value": 4,
          "unit": "sizes",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "Thirteen font sizes from 10px to 63.9px across eight screens; serif appears on Deal goal, huddle, room and debrief but never on Brief or Skills.",
      "proposed": "Replace the ramp with six roles: stat, title, heading, body, small, label. Retire 10px, 16px, 16.99px, 17px, 17.97px, 35.87px and 55.77px. Serif keeps one job: the buyer's stage line and quotes; remove it from goals and cast names.",
      "benchmark": "Apple Fitness: three type sizes carry the whole summary screen",
      "impact": 3,
      "challenge_case": "Evidence: 13 rendered sizes and two families across eight surfaces at 1440, four of them within 1px (15.99, 16, 16.99, 17px), and a serif face outside the documented pair. Benchmark: Apple Fitness summary and Linear's issue view, three to four sizes per screen. Trial: rebuild /path and the huddle with six roles on one path; pass if the five-second first fixation lands on the goal line for 4 of 5 testers.",
      "bet": {
        "thesis": "Owner sees a dog's breakfast because the ramp has thirteen steps; six roles make every screen read as one kit before anyone reads a word.",
        "synergy": "Fewer roles make mission control, intel drawer and debrief share the same heading and stat styles, so the thread looks continuous.",
        "trial": "Six-role ramp on /path, huddle and debrief for one path, behind preview; screenshot side by side with today at 1440 and 390.",
        "kill_metric": "Distinct text looks per screen stay above 9, or five-second tests still land on the wordmark first."
      }
    },
    {
      "id": "R10-A-002",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "M",
      "surface": "/path",
      "state": "after meeting 1 (43%, Pipeline), first view, no scroll",
      "viewport": "1440",
      "persona": "P5",
      "dimension": "D3",
      "kind": "bet",
      "title": "Pit-wall strip: Position, Must leave with, Can kill it",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-12.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-11.png"
        },
        {
          "type": "metric",
          "name": "mission-control card width left empty on the right",
          "value": 40,
          "unit": "%",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        },
        {
          "type": "quote",
          "ref": "Last meeting: You left without a number they will be measured on and the name of who signs."
        }
      ],
      "current": "Card stacks six left-aligned lines in 60% of its width; stage \"Pipeline\" and \"43%\" from the debrief never appear on the Deal page.",
      "proposed": "Replace the stacked lines with one three-column strip spanning the card: Position (stage + last verdict), Must leave with (goal), Can kill it (veto seat + rival). Removes the market-segment kicker line, the pitch sentence and the separate rival paragraph.",
      "benchmark": "F1 pit wall: gap, tyre, threat in one row, read in a glance",
      "impact": 3,
      "bet": {
        "thesis": "Mission control earns its name only if three readouts answer stand, next and threat in one eye sweep across the full 1440 width.",
        "synergy": "Same three readouts become the huddle header and the debrief verdict row, closing the Deal to debrief loop visually.",
        "trial": "Ship the strip on /path for every path; run the 0 to 3 mission-control test with five sellers before and after.",
        "kill_metric": "Mission-control score at 1440 stays below 3 for 3 of 5 testers."
      }
    },
    {
      "id": "R10-A-003",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "L",
      "surface": "/brief",
      "state": "Deal page to Brief Account, Pitch, Rivals and market briefing",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D6",
      "kind": "bet",
      "title": "One intel drawer on Deal replaces Brief pages and briefing",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A3-01.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-04.png"
        },
        {
          "type": "metric",
          "name": "taps from Deal page to market threats",
          "value": 5,
          "unit": "taps",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        },
        {
          "type": "metric",
          "name": "uppercase kickers read before market threats",
          "value": 14,
          "unit": "kickers",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "Intel lives in three Brief pages plus a five-screen market briefing; regulation has no home at all.",
      "proposed": "Remove the Brief's three page tabs and the five-screen briefing as a family. Replace with one segmented control under mission control: Rivals, Market, Regulation. Each shows one headline line; details open in place on tap.",
      "benchmark": "Bloomberg Terminal: one function key flips the panel, the ticker stays",
      "impact": 3,
      "bet": {
        "thesis": "Intel one toggle away, nested, turns three flat pages and a slideshow into one layered panel the seller opens only when needed.",
        "synergy": "Gives each industry's regulatory profile its first screen and feeds the huddle's rival line from the same source.",
        "trial": "Prototype the drawer on /path for two paths; count taps and kickers to rival, market and regulation before and after.",
        "kill_metric": "Taps to any of the three intel answers exceed 2, or regulation still needs a scroll."
      }
    },
    {
      "id": "R10-A-004",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/brief/pitch",
      "state": "first load at 1440",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Kill a darling: retire the uppercase kicker as a component",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-04.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-11.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-02.png"
        },
        {
          "type": "metric",
          "name": "uppercase kickers on Brief Pitch",
          "value": 9,
          "unit": "kickers",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        },
        {
          "type": "metric",
          "name": "uppercase kickers on debrief above the fold",
          "value": 8,
          "unit": "kickers",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "Pitch stacks nine uppercase kickers: \"YOUR PITCH\", \"OWN THE NARRATIVE\", \"WHERE YOU WIN\", \"YOU WIN\", \"WHERE YOU'RE EXPOSED\", \"YOUR PROOF\" and three source labels.",
      "proposed": "Remove the uppercase kicker family everywhere. Section names become the heading role in sentence case; dates and sources move to the small role after the item. Kickers on Pitch go from nine to zero.",
      "benchmark": "Apple Settings: grouped lists with sentence-case headers, no shouting labels",
      "impact": 3
    },
    {
      "id": "R10-A-005",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/path",
      "state": "after meeting 1, debrief closed",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Deal page hides the deal's stage and score",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-11.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-12.png"
        },
        {
          "type": "quote",
          "ref": "Deal · Pipeline"
        },
        {
          "type": "quote",
          "ref": "MEETING 1 · DEAL INSPECTOR"
        }
      ],
      "current": "Debrief shows \"Deal · Pipeline\" and \"43%\"; back on Deal the card still reads \"MEETING 1 · DEAL INSPECTOR\" with no stage, score or trust.",
      "proposed": "Replace the \"MEETING 1 · DEAL INSPECTOR\" kicker with the Position readout: stage word and last score in the stat role. Removes the \"Last meeting:\" sentence, which repeats the goal line word for word.",
      "benchmark": "Linear cycle view: status and progress sit at the top",
      "impact": 3
    },
    {
      "id": "R10-A-006",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/path",
      "state": "fresh start and after meeting 1",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Forty per cent of mission control and huddle sits empty",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-13.png"
        },
        {
          "type": "screenshot",
          "ref": "A-X-01.png"
        },
        {
          "type": "metric",
          "name": "Deal mission-control card empty right width (1233px content box)",
          "value": 497,
          "unit": "px",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        },
        {
          "type": "metric",
          "name": "huddle card empty right width",
          "value": 496,
          "unit": "px",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "Card is 1297px wide; text and buttons stop at x=832, leaving 497px (40%) empty on Deal and 496px on the huddle, on both paths.",
      "proposed": "Remove the 560px reading cap inside these two cards; use the three-column readout grid so content reaches the right rail. Removes the decorative glow as the only object in the right 40%.",
      "benchmark": "Stripe Dashboard: summary cards fill their grid columns",
      "impact": 2
    },
    {
      "id": "R10-A-007",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/path",
      "state": "first view at 1440",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Wordmark is the same size as the goal headline",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-02.png"
        },
        {
          "type": "metric",
          "name": "wordmark size",
          "value": 31.94,
          "unit": "px",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        },
        {
          "type": "metric",
          "name": "goal headline size",
          "value": 31.94,
          "unit": "px",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "\"Deal Master\" wordmark renders at 31.94px, matching \"Leave with a number they will be measured on…\"; my eye landed on the wordmark first.",
      "proposed": "Shrink the wordmark to the item role beside the mark. Removes the second 32px focal point so the goal line is the only title on screen.",
      "benchmark": "Linear: wordmark is smaller than any page title",
      "impact": 2
    },
    {
      "id": "R10-A-008",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/skills",
      "state": "first view",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Four body sizes inside one pixel",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-06.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-03.png"
        },
        {
          "type": "metric",
          "name": "sizes between 15.99px and 17px in use",
          "value": 4,
          "unit": "sizes",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "Text renders at 15.99px, 16px (\"Not started\"), 16.99px (Deal pitch line) and 17px (\"Prep meeting 1\"); the eye reads them as one size with noise.",
      "proposed": "Collapse the four into the body role. Removes 16px, 16.99px and 17px from every surface.",
      "benchmark": "Vercel Geist: body has one size per density",
      "impact": 2
    },
    {
      "id": "R10-A-009",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/room/1/drill-2",
      "state": "huddle before meeting 2",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Same person, two looks between Deal and huddle",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-12.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-13.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-11.png"
        }
      ],
      "current": "Farah is 14px sans on Deal and Brief, 22px serif in the huddle strip and debrief, 12px sans in the room seat chips.",
      "proposed": "One cast-name style everywhere: item role, sans. Removes the 22px serif name and the 12px seat label as separate looks.",
      "benchmark": "Apple Contacts: a person's name looks identical in every app",
      "impact": 2
    },
    {
      "id": "R10-A-010",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/room/1/drill-1",
      "state": "Sierra × Healthcare, huddle before meeting 1",
      "viewport": "1440",
      "persona": "P6",
      "dimension": "D6",
      "kind": "fix",
      "title": "Huddle cast contradicts Deal page on the healthcare path",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-X-01.png"
        },
        {
          "type": "screenshot",
          "ref": "A-X-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-X-04.png"
        },
        {
          "type": "quote",
          "ref": "Malcolm Chief Medical Officer"
        },
        {
          "type": "quote",
          "ref": "Farah can stop it."
        }
      ],
      "current": "Deal and Brief name the veto \"Farah · Chief Medical Officer\" and Chloe, Anders, Minh; the huddle strip shows Lachlan, Anouk, Malcolm (Chief Medical Officer), Chidinma.",
      "proposed": "One cast source per path feeds Deal, Brief, huddle and room. Removes the second name set from the huddle strip.",
      "benchmark": "Football Manager: the squad list never changes between screens",
      "impact": 3
    },
    {
      "id": "R10-A-011",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "M",
      "surface": "/brief",
      "state": "Account, Pitch, Rivals and market briefing, both paths",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "upgrade",
      "title": "Regulation that bites the deal is on no screen",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A3-01.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-04.png"
        },
        {
          "type": "quote",
          "ref": "Fast release cadence means frequent model retirements and re-validation for regulated teams."
        },
        {
          "type": "quote",
          "ref": "complain to the regulator about access"
        }
      ],
      "current": "Banking path never names a rule; regulation surfaces only as \"re-validation for regulated teams\" in Rivals and a healthcare buyer quote.",
      "proposed": "Add Regulation as the third intel segment, one headline per industry from its existing risk profile. Replaces the Account \"Why they can stop it:\" row, which repeats the veto line already on Deal.",
      "benchmark": "Stripe docs: compliance notes sit inline beside the feature they constrain",
      "impact": 3
    },
    {
      "id": "R10-A-012",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "M",
      "surface": "/briefing",
      "state": "from Deal page via Full brief and The market",
      "viewport": "1440",
      "persona": "P5",
      "dimension": "D6",
      "kind": "fix",
      "title": "Market threats sit five taps and fourteen kickers deep",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A3-01.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-03.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-04.png"
        },
        {
          "type": "metric",
          "name": "taps Deal to market threats",
          "value": 5,
          "unit": "taps",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "\"Full brief\", \"The market\", then \"Next\" three times to reach \"What threatens the deal\" on screen 4 of 5.",
      "proposed": "Remove the five-screen briefing; its two threat lines become the Market segment's headline. Taps drop from five to one.",
      "benchmark": "Bloomberg: market context one key away, never a slideshow",
      "impact": 2
    },
    {
      "id": "R10-A-013",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/brief/pitch",
      "state": "first load",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Kicker colours used as decoration on Pitch",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-04.png"
        },
        {
          "type": "metric",
          "name": "text colours on Pitch",
          "value": 7,
          "unit": "colours",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "Kickers render in three colours: teal \"OWN THE NARRATIVE\", green \"YOU WIN\" and source labels, red \"WHERE YOU'RE EXPOSED\"; seven text colours on one page.",
      "proposed": "Keep profit green and leak red for verified and missed only. Remove teal and green from labels; text uses ink, charcoal and slate.",
      "benchmark": "Stripe: colour marks status, never section labels",
      "impact": 1
    },
    {
      "id": "R10-A-014",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "M",
      "surface": "/brief/rivals",
      "state": "OpenAI selected",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Rivals has 23 left edges and tinted quadrants",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A3-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-X-03.png"
        },
        {
          "type": "metric",
          "name": "distinct text left edges",
          "value": 23,
          "unit": "edges",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "Rival tile row, a header row, then four tinted quadrants (pink \"THEY'LL HIT YOU ON\", green \"YOUR PIVOT\"); text starts on 23 different x positions.",
      "proposed": "Replace the quadrants with one list: pivot first, then hit, gap, ask, all on one rail. Removes the pink and green tints and the five-tile rival picker in favour of one rival menu.",
      "benchmark": "Linear issue view: one left rail, properties in a single column",
      "impact": 2
    },
    {
      "id": "R10-A-015",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/room/1/drill-2",
      "state": "huddle, no opener chosen",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Disabled Walk in hides its Enter keycap",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-13.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-07.png"
        }
      ],
      "current": "\"Walk in\" disabled grey with an \"Enter\" keycap rendered near-white on grey; the keycap is unreadable until an opener is picked.",
      "proposed": "Hide the keycap while the action is disabled; show it only when Walk in is live. Removes one invisible element.",
      "benchmark": "Superhuman: shortcuts appear only on actions you can take",
      "impact": 1
    },
    {
      "id": "R10-A-016",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/room/1/drill-2",
      "state": "first beat of meeting 2",
      "viewport": "390",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Phone room header truncates progress under the signals pill",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-05.png"
        }
      ],
      "current": "At 390 the progress label reads \"Openin\" and is overlapped by the \"Criteria Process\" signals pill.",
      "proposed": "Move the signals pill out of the header into the collapsed ledger pill under the cast strip. Removes the overlap and one header object.",
      "benchmark": "Apple Fitness+: one status line per header on phone",
      "impact": 2
    },
    {
      "id": "R10-A-017",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/path",
      "state": "after meeting 1, first view",
      "viewport": "390",
      "persona": "P5",
      "dimension": "D6",
      "kind": "fix",
      "title": "Phone Deal page hides its action under the tab bar",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-01.png"
        },
        {
          "type": "metric",
          "name": "top of Retry meeting 1 button in an 844px viewport",
          "value": 767,
          "unit": "px",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "\"Retry meeting 1\" starts at 767px, behind the bottom tab bar; mission control fills the screen but the next step is hidden.",
      "proposed": "Remove the pitch sentence and market-segment kicker from the phone card so the action lands above the tab bar.",
      "benchmark": "Duolingo: the start button is always above the tab bar",
      "impact": 2
    },
    {
      "id": "R10-A-018",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/room/1/drill-1",
      "state": "debrief after meeting 1",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Debrief stacks eight kickers and two giant sizes",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-11.png"
        },
        {
          "type": "metric",
          "name": "uppercase kickers above the fold",
          "value": 8,
          "unit": "kickers",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        },
        {
          "type": "metric",
          "name": "font sizes",
          "value": 8,
          "unit": "sizes",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "\"No next step yet.\" at 55.8px beside \"43%\" at 63.9px, then eight kickers: \"DEAL STAGE\", \"TRUST\", \"SIGNALS\", \"HOW YOU LEFT THE ROOM\" and four more.",
      "proposed": "One stat role for the verdict and score; remove the 55.8px headline size and the three kicker-labelled stat boxes, which repeat the move dots.",
      "benchmark": "Apple Fitness: one ring summary, details on tap",
      "impact": 2
    },
    {
      "id": "R10-A-019",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/brief",
      "state": "Account, Pitch and Rivals",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Three tab styles in two taps",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A3-01.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-02.png"
        }
      ],
      "current": "Hub nav is a light pill with a white thumb; Brief tabs are a black-filled segment; Rivals adds a row of five bordered tiles as a third picker.",
      "proposed": "One segmented control style for every switch. Removes the black-filled segment and the tile picker.",
      "benchmark": "Apple iOS: one segmented control everywhere",
      "impact": 2
    },
    {
      "id": "R10-A-020",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/room/1/drill-1",
      "state": "debrief after a failed meeting",
      "viewport": "1440",
      "persona": "P5",
      "dimension": "D6",
      "kind": "upgrade",
      "title": "Debrief's main action points back, not along the thread",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-11.png"
        },
        {
          "type": "quote",
          "ref": "Back to my path"
        },
        {
          "type": "quote",
          "ref": "Try again"
        }
      ],
      "current": "\"Try again\" is the primary action; \"Back to my path\" is secondary, though the thread runs debrief to Deal.",
      "proposed": "Make the thread's next step the one primary action and demote \"Try again\" to secondary. Removes the second competing emphasis.",
      "benchmark": "Duolingo: Continue is primary, retry is secondary",
      "impact": 2
    },
    {
      "id": "R10-A-021",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "M",
      "surface": "/skills",
      "state": "fresh start",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "Three card levels before the first skill",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-06.png"
        },
        {
          "type": "metric",
          "name": "distinct text left edges above the fold",
          "value": 21,
          "unit": "edges",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "\"DAILY REPS\" card, \"President's Club\" card, five trophy tiles, then \"Sales fundamentals\"; 21 left edges above the fold.",
      "proposed": "Fold Daily reps and President's Club into one header row; remove the empty-state card \"Your first meeting opens daily reps.\" Trophies stay as the single art row.",
      "benchmark": "Things 3: one header, then the list",
      "impact": 1
    },
    {
      "id": "R10-A-022",
      "scope": "every surface of this kind",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/room/1/drill-1",
      "state": "first beat of meeting 1",
      "viewport": "1440",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Room adds off-ramp sizes: 10px keycaps, 35.9px quote mark",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-09.png"
        },
        {
          "type": "metric",
          "name": "room font sizes",
          "value": 6,
          "unit": "sizes",
          "tool": "Chrome DevTools (computed styles via Playwright)"
        }
      ],
      "current": "Room renders 10px keycaps \"1 2 3\" and a 35.87px opening quote glyph, sizes used nowhere else; 25 text left edges above the fold.",
      "proposed": "Keycaps use the label role; the quote glyph inherits the stage line size. Removes 10px and 35.87px from the ramp.",
      "benchmark": "Linear: keycaps share the label size",
      "impact": 1
    },
    {
      "id": "R10-A-023",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "effort": "S",
      "surface": "/room/1/drill-1",
      "state": "huddle before meeting 1 with Brief sheet open",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Pitch and pivot said three times before walking in",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-07.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-05.png"
        },
        {
          "type": "quote",
          "ref": "ChatGPT wins the seat count. Win the workload"
        }
      ],
      "current": "\"Sell reliability on real work…\" and \"ChatGPT wins the seat count…\" appear verbatim on Deal, in the huddle, and again in the Brief sheet.",
      "proposed": "Huddle keeps only the question \"How do we open?\" and the two openers; remove the repeated pitch and pivot lines, which the Deal strip already holds.",
      "benchmark": "Stripe: each fact has one home",
      "impact": 2
    }
  ],
  "not_tested": [
    {
      "item": "Meeting 2 played to its debrief",
      "reason": "My meeting 1 scored 43% (pass is 75%), so meeting 2's huddle and first beat were opened with ?preview=1 and not played through."
    },
    {
      "item": "Brief Pitch, Rivals and Skills at 390",
      "reason": "Phone run covered Deal page, Brief Account, Rivals first view, huddle and room; Pitch and Skills were checked at 1440 only."
    },
    {
      "item": "Market briefing screen 5 check",
      "reason": "Not answered; the threat content ends on screen 4."
    },
    {
      "item": "Benney's five attached screenshots",
      "reason": "Not visible to this reviewer; the same path (Anthropic × Banking & FSI) was replayed live instead."
    },
    {
      "item": "OpenAI × Banking & FSI",
      "reason": "Cross-path check used Sierra × Healthcare instead."
    }
  ]
}
```
