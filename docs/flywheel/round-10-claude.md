# Round 10, Reviewer C: Claude's sealed read

Written on 2026-12-13 before reading either model's return. Built from `main` at 05e8648 (after Round 9 W3), using the screen pack in `flywheel-r10/screen-pack/` (OpenAI × Banking & FSI, 1440 and 390) and Benney's five screenshots (Anthropic × Banking & FSI). Counts come from the code and the pack.

## Verdict

Round 9 fixed the thread: position, anchor, move, answer. The look did not follow. Each round added a good part in its own style, so the Deal page now reads like five products glued together. There are five kinds of drift:

1. **Two type families fight on one card.** The condensed serif carries six jobs: the position line, the anchor, the huddle's seat names, the room's top line, the spoken line, and the debrief. The sans carries everything else. On the deal card, the serif position line sits directly above a sans kicker and a serif headline.
2. **The ramp is too long.** There are 19 named text roles. One Deal page shows at least seven sizes. Small uppercase kickers appear 106 times across the app, in six colours (slate, green, red, ink, gold, blue). Brief › Pitch alone stacks seven of them.
3. **Cards are full width, but the text is half width.** The deal card and the huddle cap their text at the stage measure (46rem) inside a 1440 frame, so the right half sits empty. Benney calls this "left indents with half the screen used".
4. **Cards sit inside cards.** There are three surface levels: the grey page, the white card, then a bordered box inside it (the pillar header with its black left bar, the proof cards, the call notes paper). The app uses four radii plus pills.
5. **One job is drawn many ways.** The rival in the deal appears as a picker tile, a header chip ("In this deal"), a logo row, and a two-by-two grid. The veto appears as a badge, a heading row, and a footer sentence ("Why they can stop it:").

None of these is a bug. Together they make the "dog's breakfast".

## The system in one paragraph

**One family, five roles, one card level, and one component per job. Voices are serif, the system is sans.**

- **Type.** Geist runs the whole UI in five roles:
  - Display: one per screen, and it is the anchor.
  - Title
  - Body
  - Meta: small, slate, sentence case.
  - Number: tabular.
- **The serif.** It keeps one job: words a person says (the buyer's line, a quote). That rule ties the hub to the room without a second brand.
- **Kickers.** No uppercase kickers. A section names itself with a Title, or with nothing.
- **Grid.** A 12-column grid in the 72.5rem frame. Paragraphs keep their measure, but cards size to the grid, so nothing sits half empty.
- **Surfaces.** One surface level: the page, then cards. Sections inside a card split with a hairline, never a box. Two radii: card and pill.

## Mission control

The top of the Deal page answers three questions in two seconds: where the deal stands, what's next, and who can kill it.

- **Left (7 columns).** The account name and value, then the anchor as the page's one Display line, then "Prep meeting N".
- **Right (5 columns): the pulse is the people.** The four seats as faces, each with the posture they ended the last meeting on (open, guarded, against). The veto is marked once. Under them, two numbers: signals proven so far and the forecast.

This uses art we already have (faces first, the strongest art in the product). It shows that a deal moves when people move, and it replaces three text rows: the last meeting line, the veto row and the rival row.

## How intel nests

Under mission control, one segmented control: **Next meeting · Rival · Market · Regulation**. It defaults to Next meeting.

- **Next meeting.** The pillar's steps. This is today's trail, without the boxed pillar header.
- **Rival.** The rival in play as one row: their attack, then our pivot, then the ask. The other rivals and the evidence sit in a disclosure.
- **Market.** Our position line, where we win and where we're exposed, and the proof in a disclosure. The market briefing folds in here.
- **Regulation.** The industry's regulatory and risk profile (every industry already carries five points, unshown today). The veto's reason sits here too, because it is usually a regulatory reason.

The Brief's three routes become links into these views. The room's Brief sheet shows the same four views.

## What retires

1. Every uppercase kicker.
2. The pillar header box and its black left bar.
3. Proof cards inside a card.
4. The "In this deal" chip, where the row already says it.
5. The rival picker tiles, which become a disclosure in Rival.
6. "Who can stop it" as a separate block.
7. Call notes as a paper card (they become the meeting's row history).
8. The serif on seat names in the huddle.
9. Gold, blue and green kickers.

## Bets ranked

1. **Voices are serif, the system is sans; five roles.** Thesis: the drift is type first, and two rules fix most of it. Synergy: the room's serif becomes meaningful instead of decorative. Trial: every hub and the huddle in one PR. Kill metric: more than six distinct text styles on any hub in the pack.
2. **The pulse is the people.** Thesis: a deal's status is who is with you. Synergy: postures, faces and the debrief plates already exist. Trial: the Deal page on every path. Kill metric: Benney can't say the deal's state from the top half at 1440.
3. **Intel is one segmented control on the Deal page, and the Brief pages retire as destinations.** Thesis: nested beats tabbed. Synergy: the room's Brief sheet uses the same four views. Kill metric: more than two taps to any intel fact.
4. **Fill the frame.** A 7/5 split on the Deal page and the huddle at desktop width, with one card level. Kill metric: any hub card whose text uses less than 60% of its width at 1440.
5. **A kit gate.** CI fails if a hub renders an uppercase kicker, a nested card, or a text style outside the five roles. Without it, the drift comes back.

## Kill a darling

The **kicker** (the small uppercase label). It was the system's way of saying "this is a section". Now it is on every block, so it says nothing. Removing it frees the eye to land on the anchor first.

## Steelman against my top bet

The condensed serif is the most crafted thing on screen, and the anchor in serif is why mission control already feels like a deal and not a dashboard. An all-sans Deal page could read like generic SaaS. Possible answer: keep the anchor in serif as the one quoted intent, and test both with Benney.

## What the other two will miss

- **Grok** will add atmosphere (gradients, motion, more art) to fix what is a subtraction problem.
- **Antigravity** will produce a correct token spec, but leave the Deal page's first two seconds undecided, and miss where the hub ends and the lit room begins.

## Findings

```json
{
  "reviewer": "C",
  "round": 10,
  "site": "https://dealmaster.tech",
  "date": "2026-12-13",
  "scorecard": [
    {
      "surface": "/path",
      "dimension": "D5",
      "score": 2,
      "why": "Two families on one card, seven sizes, kickers in four colours, half-empty cards.",
      "benchmark": "Linear project page"
    },
    {
      "surface": "/brief/pitch",
      "dimension": "D3",
      "score": 2,
      "why": "Seven kickers stacked, proof cards inside a card.",
      "benchmark": "Stripe docs"
    }
  ],
  "findings": [
    {
      "id": "R10-C-001",
      "surface": "/path",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "bet",
      "title": "Voices are serif, the system is sans, in five roles",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b1_deal.png"
        },
        {
          "type": "screenshot",
          "ref": "platform/1440-path.png"
        }
      ],
      "current": "Two families meet on one card: a condensed serif on the position line and the anchor, a sans everywhere else, across 19 text roles.",
      "proposed": "The sans runs every hub in five roles (display, title, body, meta, number). The serif keeps one job: words a person says. The anchor on the Deal page and the huddle moves to the sans display role.",
      "benchmark": "Apple: one family, a short ramp; the editorial face only for quotation",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "challenge:G03",
      "confidence": "High",
      "bet": {
        "thesis": "The drift is type first; two rules fix most of it.",
        "synergy": "The room's serif becomes meaningful instead of decorative.",
        "trial": "Every hub and the huddle in one PR on every path.",
        "kill_metric": "More than six distinct text styles on any hub in the pack."
      },
      "challenge_case": "G03 names Bricolage Grotesque for display, which is not shipped; the owner's brief asks for one streamlined type system, so the guardrail should describe it."
    },
    {
      "id": "R10-C-002",
      "surface": "/path",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D3",
      "kind": "bet",
      "title": "The pulse is the people",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b1_deal.png"
        }
      ],
      "current": "Mission control states position, anchor, veto and rival as four text rows; where the deal stands is not shown.",
      "proposed": "Show the deal's state at a glance beside the anchor: signals proven, the forecast, and who is with you, in place of the last meeting, veto and rival text rows.",
      "benchmark": "F1 pit wall: three readouts in one row",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "bet": {
        "thesis": "A deal's status is who is with you and what you have proven.",
        "synergy": "Postures, faces, signals and the forecast already exist.",
        "trial": "The Deal page on every path.",
        "kill_metric": "The owner can't say the deal's state from the top half at 1440."
      }
    },
    {
      "id": "R10-C-003",
      "surface": "/path",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D6",
      "kind": "bet",
      "title": "Intel is one segmented control on the Deal page",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b3_brief_account.png"
        },
        {
          "type": "screenshot",
          "ref": "benney/b4_brief_pitch.png"
        },
        {
          "type": "screenshot",
          "ref": "benney/b5_brief_rivals.png"
        }
      ],
      "current": "Competitive, market and account intel live on three Brief pages and a five-screen market briefing; regulation shows nowhere.",
      "proposed": "One control under mission control: Rival, Market, Regulation, each opening in place with detail in disclosures. The Brief pages become links into it.",
      "benchmark": "Linear: one view switcher, content changes in place",
      "impact": 3,
      "effort": "L",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "bet": {
        "thesis": "Nested beats tabbed.",
        "synergy": "The room's Brief sheet can show the same views.",
        "trial": "The Deal page on every path.",
        "kill_metric": "More than one tap to any intel view from the Deal page."
      }
    },
    {
      "id": "R10-C-004",
      "surface": "/path",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "bet",
      "title": "Fill the frame",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b1_deal.png"
        },
        {
          "type": "screenshot",
          "ref": "benney/b2_huddle.png"
        }
      ],
      "current": "The deal card and the huddle cap text at the stage measure inside a full-width card, so about 40 percent of the card sits empty at 1440.",
      "proposed": "Split mission control and the huddle into a wide main column and a side column at desktop widths; one card level.",
      "benchmark": "Stripe dashboard: content reaches the frame's right rail",
      "impact": 2,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "bet": {
        "thesis": "Empty half-cards read as unfinished.",
        "synergy": "The side column holds the people and the stakes already on the card.",
        "trial": "Deal page and huddle.",
        "kill_metric": "Any hub card whose content uses less than 60 percent of its width at 1440."
      }
    },
    {
      "id": "R10-C-005",
      "surface": "/brief/pitch",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "bet",
      "title": "A kit gate",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b4_brief_pitch.png"
        }
      ],
      "current": "Nothing stops a new uppercase kicker, a nested card or an off-ramp size.",
      "proposed": "CI fails a hub that renders an uppercase kicker, a nested card, or a text style outside the roles.",
      "benchmark": "Vercel Geist: lint rules hold the kit",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High",
      "bet": {
        "thesis": "Without a gate the drift returns within a round.",
        "synergy": "The design-system gate already scans classes.",
        "trial": "One gate file over every component.",
        "kill_metric": "A new kicker or nested card reaches main."
      }
    },
    {
      "id": "R10-C-006",
      "surface": "/brief/pitch",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "Retire the uppercase kicker",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b4_brief_pitch.png"
        }
      ],
      "current": "Small uppercase labels sit above nearly every block, 106 uses in six colours; Pitch stacks seven.",
      "proposed": "No uppercase kickers. A section names itself with a title in sentence case, or with nothing.",
      "benchmark": "Apple settings: sentence-case group titles",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R10-C-007",
      "surface": "/path",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D9",
      "kind": "fix",
      "title": "No cards inside cards",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b1_deal.png"
        },
        {
          "type": "screenshot",
          "ref": "platform/1440-path.png"
        }
      ],
      "current": "The pillar header is a bordered box with a black left bar inside a white card on a grey page; proof cards sit inside a card.",
      "proposed": "One surface level: page, then card. Sections inside a card split with a hairline.",
      "benchmark": "Things 3: one surface, hairline sections",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R10-C-008",
      "surface": "/brief/rivals",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D5",
      "kind": "fix",
      "title": "One component per job for the rival and the veto",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b5_brief_rivals.png"
        },
        {
          "type": "screenshot",
          "ref": "benney/b1_deal.png"
        }
      ],
      "current": "The rival is a picker tile, a header chip, a logo row and a two-by-two grid; the veto a badge, a heading row and a footer sentence.",
      "proposed": "One person row and one rival row used everywhere; other rivals in a disclosure.",
      "benchmark": "Stripe: one object, one row component",
      "impact": 2,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R10-C-009",
      "surface": "/path",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P3",
      "dimension": "D6",
      "kind": "upgrade",
      "title": "Show the regulation that bites",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b3_brief_account.png"
        }
      ],
      "current": "Every industry carries a regulatory and risk profile; no screen shows it.",
      "proposed": "Show it as the Regulation view on the Deal page, with the veto's reason beside it.",
      "benchmark": "Bloomberg: the rule that moves the deal sits beside the deal",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R10-C-010",
      "surface": "/room/[tier]/[mode]",
      "state": "fresh path and after meeting 1",
      "viewport": "both",
      "persona": "P7",
      "dimension": "D5",
      "kind": "fix",
      "title": "The huddle's seat names drop the serif",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "benney/b2_huddle.png"
        }
      ],
      "current": "Seat names on the huddle strip are set in the condensed serif while the speakers below are sans.",
      "proposed": "Seat names in the sans title role; the serif stays for what people say.",
      "benchmark": "Apple: names are UI, quotes are voice",
      "impact": 1,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    }
  ],
  "not_tested": [
    {
      "item": "Live play beyond meeting 1",
      "reason": "Screen pack only"
    }
  ]
}
```
