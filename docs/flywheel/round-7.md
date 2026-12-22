# Round 7: the three-model flywheel (Grok, Antigravity, Claude)

Dec 13, 2026 · @Benney

## For Benney: how to run this round

This page is the task for both outside models. Paste the whole page; everything from Part 1 down is addressed to them. The way of working is in `docs/flywheel/README.md`.

1. **Grok (Reviewer A).** Paste this page. Kick off: *"You are Reviewer A. Execute this round. Play the live site at https://dealmaster.tech, return the Markdown in exactly the Part 6 format, with your screenshots attached."* Save its answer as `docs/flywheel/round-7-grok.md`.
2. **Antigravity (Reviewer B).** Give it repo access and the screen pack in project files `flywheel-r7/screen-pack/`. Kick off: *"You are Reviewer B. Execute docs/flywheel/round-7.md. Return the output in exactly the Part 6 format and save it as docs/flywheel/round-7-antigravity.md."*
3. **Claude (Reviewer C)** has already written its read, sealed in project files `flywheel-r7-claude-sealed/`. Don't give it to either model, and don't show either model the other's read.
4. Bring both files back to Claude. Claude runs the intake across all three, writes the synthesis with the convergence matrix, puts at most three decisions in front of you, then builds in waves.

## Part 1. Mission

Deal Master (https://dealmaster.tech) is a zero-typing simulator where enterprise sellers learn how AI really gets bought. You sit in a scripted buyer meeting (a CISO with a veto, a CFO who wants the unit cost, procurement who wants the exit clause) and every move you pick is graded on what the buyer says back. One account runs across four pillars of meetings; your forecast moves only on verified buyer proof.

The owner's standing brief:

- **Elite enterprise, gamified.** Duolingo's pull, a sales leader's respect. Sellers should build skills throughout the day, between calls.
- **Bring the room to life, never sedate it.** The room should feel like an enterprise AI deal room in 2026: people with jobs, tension, consequence.
- **Brevity and craft.** Elite EdTech simplicity. Nothing on screen that does not earn its place.
- **Ship a complete beta to testers first.** Bets that make the beta something testers tell other sellers about rank highest.

This round is different from the last six. Three models review the platform independently: Grok plays it live, Antigravity takes it apart from the code and the screen pack, and Claude has written its own read and sealed it. Where two or three of you land on the same idea without seeing each other, the product owner has said we can make **bold** changes. So this round asks for ambition first: platform moves, not only polish.

## Part 2. Where the product is now (what shipped since the last outside review)

Read this so you don't file what already exists.

**Readable (UX Round 1, Dec 12).** The room's reveal plays in beats (your line, the buyer thinks, the reply lands, the consequence, then your next move). One attention system decides what is loud on each beat. A miss names its own failure, not a stock "too passive". The debrief lists the move that lost each seat. Seat labels are short role names. The room fits a 375×667 phone.

**Alive (UX Round 2, Dec 13).** Your line lands on the table. The addressed buyer shows thinking dots. Replies are spoken (voices). Silent seats react when a move touches their job. The buyer's own words lie on the table as evidence slips. The top bar names the part of the meeting (opening, discovery, close). A long silence shows one score-free line on the speaker's seat (the only timer-like element allowed). The debrief leads with the deal, opens any move as a call moment, hands you a Monday follow-up email to copy, and keeps call notes in the Brief as a Deal Book ("Up from 48% last time").

**Art direction "Ink and lamplight" (Dec 13).** The room is a lit set drawn in ink: a window wall and skyline behind, a drawn table with grain and props, one warm key light on the speaker, faces first (large portraits, the speaker's name in a serif). A title card opens each meeting. Debrief plates light each seat warm, even or cool by how you left them. The path's current node is lit; the route between nodes is drawn.

**Retired on purpose, don't bring back:** a term-sheet slider and a stance picker (each control mapped to the right answer), a generic three-lane "shared responsibility" board after every interrupt (the same board on every path, and its hover gave the answer away), a "rewind to the missed beat" button (it repeats a question), and a 4-second timed interrupt window (held by the owner).

**Open from earlier rounds, test them:**

- H1. Room systems that contradict the moment: a coach line about "the next turn" after the meeting has ended; a listener reaction on a seat that just walked out.
- H2. The miss is louder than the meeting: on a weak or trap move, more surfaces turn red than the one that should.
- H3. The last turn reads as a report, not a meeting ending.
- H4. The start of a meeting barely shows what the last meeting left behind.
- H5. Faces, names and roles drift across paths (one known case: a male portrait for a female name on the Agentic Harness path).
- H6. The phone gets a reduced version of the room's life.
- H7. The landing, setup and skills screens have not had the art direction yet; does the journey feel like one product?

**A known doc mismatch, not a finding:** the framework's G02, G03 and G05 below still describe a gradient primary action and a Bricolage display face. What shipped is an ink primary action, Geist for text and Instrument Serif for the room's voices and names. The owner is deciding which is canonical. Review what you see; don't file the mismatch itself.

## Part 3. The questions for this round

Answer these in your narrative. Your findings are the evidence.

1. **Aliveness (D10).** Does the room feel like a meeting with people in it, or a quiz with portraits? Name the moment it feels most alive and the moment it goes dead.
2. **Pull.** Why would a seller open this tomorrow, between calls, without a push notification? What would make them send it to a colleague?
3. **The deal across meetings.** Does the account move? Does the next meeting know what the last one did?
4. **One product.** From the landing to the debrief, does it feel like one studio made it?
5. **The platform.** What turns this from a strong simulator into a platform sellers and their teams return to? Think beyond the deal room: the path, the Brief, daily reps, sharing, company rooms, the content engine, teams. What compounds?

## Part 4. Your lane

### Reviewer A: Grok (live play, market, contrarian)

You can't see the code. You can play the live site and you know the market. Your job is what only live play and a market view can show.

| Run | What | Personas |
| --- | --- | --- |
| A1 | **First five minutes.** Fresh private window at phone size. Landing, play the hero room, then setup, to the first move of the first meeting. Count taps and seconds; note each hesitation. | P5, P6 |
| A2 | **Play a deal.** Pillar 1 end to end on one path: one meeting on your best judgment, one with a deliberate wrong move, one as fast as you can. Then open the Brief and the call notes. Does the account move? Does meeting 2 remember meeting 1? | P6, P8 |
| A3 | **Second path, other layer.** A different layer and industry, Pillar 1 meeting 1. Is it a different deal, or the same game reskinned? | P6, P9 |
| A4 | **Measure.** PageSpeed Insights mobile on `/`, `/path`, `/room/1/drill-1` (second run). | P1 |
| A5 | **The market read.** How do AI sellers in late 2026 actually learn, practise and share? What would make this the thing they post about? What feels dated already? Cite what you saw (a product, a post, a public page) in `benchmark`. | P9, P5 |
| A0 | **Overlap.** Score `/`, `/path`, `/room/[tier]/[mode]` and the debrief on D1 to D10. | all |

Attach your screenshots named `A-<run>-<n>.png` and cite them in `evidence`. A timing you took by hand is a `metric` with `tool: "stopwatch"`.

### Reviewer B: Antigravity (repo, screen pack, systems)

You can read the code and the screen pack. Your job is what only taking it apart can show: how the systems connect, where they contradict, and what the code already holds that the screen does not use.

| Run | What | Personas |
| --- | --- | --- |
| B1 | **Coherence audit.** For each beat of one turn (pack `p1d1`), list every system that shows something: coach, listeners, silence tell, agenda, evidence slips, voice, posture, verdict, floor, forecast. Mark any two that disagree, and any that speak when the meeting is over. Then the same for the interrupt and walkout (`p1d2`). | P2, P8 |
| B2 | **Unused depth.** What does the content and engine already know (buyer state, failure modes, call notes, the deal block, field signals, competitor counters) that the player never feels? These are the cheapest bold moves. | P8, P9 |
| B3 | **The journey as one product.** Walk the platform pack (landing to skills, 390 and 1440). Where does the art direction stop? Run the twelve polish checks (framework section 5A) on landing, path, room, debrief. | P7, P4 |
| B4 | **Game and narrative design.** Tension, consequence, pacing, reasons to play the next meeting; do the people feel like people with jobs? | P8 |
| B0 | **Overlap.** Score `/`, `/path`, `/room/[tier]/[mode]` and the debrief on D2 to D10 (D1 only if you measured). | all |

Describe the screen in each finding's text. You may point at code only in the optional `code_ref` field: rows that name code in the title, current or proposed text are void on intake.

**Screen pack** (project files `flywheel-r7/screen-pack/`, built from `main` on Dec 13):

- Platform, at `390` and `1440`: `landing`, `start-step-1`, `start-step-2`, `connect`, `path`, `briefing`, `concept-1`, `room-1-drill-1-brief`, `room-1-drill-1-live`, `room-1-drill-1-after-move`, `room-1-drill-1-debrief`, `brief-account`, `brief-pitch`, `brief-rivals`, `signals`, `skills`, `settings` (for example `1440-path.png`).
- Deep room states: `p1d1/` (Foundation Models × Banking, Pillar 1 meeting 1, every beat, 1440×900 and 390×844), `p1d2/` (meeting 2 with the interrupt and a walkout), `p2d1-harness/` (Agentic Harness, Pillar 2 meeting 1, 1440). Cite them as `p1d1/<file>.png`. Each folder holds `metrics_<viewport>.json` (type sizes, shadows, tray position, buttons on screen).

## Part 5. Creative tension: the rules of this round

1. **You are one of three, sealed.** You will not see the other reads; they will not see yours. Agreement only counts when it is independent, so don't hedge toward what you think the others will say.
2. **File at least three bets, at most five** (`kind: "bet"`, Part 6). A bet is a platform move: it changes more than one screen and connects systems that already exist. Fill `thesis`, `synergy`, `trial` and `kill_metric`. Two or three models filing the same bet licenses Claude to build it boldly. A bet may cross a guardrail: then it is also a challenge (`guardrail: "challenge:Gxx"` plus `challenge_case`), and it goes to the owner as one decision with the trial pre-built.
3. **Kill a darling.** Name one thing on screen today that should go, and what removing it frees. File it as a finding.
4. **Steelman against yourself.** In the narrative, write the strongest case against your own top bet, in at most 60 words.
5. **Predict the blind spot.** In the narrative, name what you expect the other two reviewers to miss, in one line each.
6. **Evidence or it didn't happen.** Every finding cites a screen, a live URL or a measured metric. Every row is reproduced before it is adopted.
7. **Every path.** A finding that only holds on one path is weak. Say which paths you checked.

## Part 6. Return format

One Markdown file:

1. **Narrative**, at most 500 words, under these headings: *Verdict* (one paragraph), *The platform thesis* (where the 10x is), *Bets ranked* (one line each), *Kill a darling*, *Steelman against my top bet*, *What the other two will miss*, and the four core-surface verdicts (landing, path, room, debrief: what makes it feel rudimentary and the one move that fixes the most).
2. **Exactly one** fenced `json` block in the shape of the framework's section 8 (below), with these changes for this round:
   - `round` is `7`. `reviewer` is `"A"` (Grok) or `"B"` (Antigravity). IDs are `R7-A-001` or `R7-B-001`, numbered in order.
   - At most 30 findings, at least 3 bets, at least 5 on D10, at least 5 on D9.
   - Personas run P1 to P9 and dimensions D1 to D10.

A bet row looks like this. The values show the shape only; they are not a finding, so don't file this one.

<!-- 10x:bet -->
```json
{
  "reviewer": "B",
  "round": 7,
  "site": "https://dealmaster.tech",
  "date": "2026-12-14",
  "scorecard": [
    {
      "surface": "/room/[tier]/[mode]",
      "dimension": "D10",
      "score": 3,
      "why": "Seats react and the reply is spoken, but the meeting forgets you the moment it ends.",
      "benchmark": "Disco Elysium: every choice is remembered by the people in the room"
    }
  ],
  "findings": [
    {
      "id": "R7-B-001",
      "surface": "/room/1/drill-2",
      "state": "first seconds of the second meeting, after a weak first meeting",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "bet",
      "title": "The buyers remember the last meeting before you speak",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "1440-room-1-drill-1-debrief.png"
        }
      ],
      "current": "What you did last time shows as a small carried-in mark and in the call notes. Nobody in the room says it.",
      "proposed": "Open each meeting with one line from the seat you lost last time, in their voice, and that seat starts guarded. Replaces the generic opening line; no new panel.",
      "benchmark": "Mass Effect: a squadmate opens the next scene with what you did",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "A deal is a run of meetings. If the room remembers, every move carries weight into the next one, which is the reason to come back.",
        "synergy": "Uses what is already on screen: call notes, the debrief plates, the posture words and the voices. No new system.",
        "trial": "Pillar 1 meeting 2 on one layer, two opening variants, every path in one PR behind the same copy schema.",
        "kill_metric": "Share of learners who start meeting 2 the same day does not rise."
      },
      "code_ref": "the debrief plates and the call notes already hold the per-seat result",
      "confidence": "Medium"
    }
  ],
  "not_tested": [
    {
      "item": "The phone at 200% zoom",
      "reason": "Screen pack only"
    }
  ]
}
```
<!-- /10x:bet -->

## Part 7. The shared framework (the bar all three reviewers score against)

The framework's own example in section 8 is from Round 6; use the Round 7 rules in Part 6 for ids and counts.

<!-- 10x:framework -->
### 1. The goal

Deal Master (https://dealmaster.tech) is a zero-typing simulator where enterprise sellers learn how AI gets bought: scripted buyer rooms, graded on what the buyer says back. The aim of this run is a 10x step in sophistication, intuitiveness, speed and crispness, so the product reads as world class and not as a vibe-coded site. The product owner's own read today: it still feels rudimentary. Polish is a first-class goal of this run, stress-tested by principal product designers (D9, P7, section 5A), not a tidy-up at the end. Build on what is there. The best finding makes the product faster, clearer or more learnable and removes something on the way.

Recent outside specs were mostly blocked for two reasons. They re-proposed decisions already taken (section 4 lists them), and they described pages, components and files that don't exist. This run fixes both: every finding cites the live site or the screen pack, and every proposal is checked against the guardrails before it is sent.

### 2. Dimensions and scoring

Score each surface you review from 1 to 5 on each dimension you cover; every reviewer scores D9 and D10 on every surface. Half points are allowed. A 5 means a named benchmark product would ship it unchanged.

| ID | Dimension | What you measure | 1 | 3 | 5 | Benchmarks |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | Speed | Mobile LCP, INP, CLS and JS weight from PageSpeed Insights or WebPageTest; time from tap to response | LCP over 4s, or a blank or "Loading…" screen first | LCP 2.5s, INP 200ms, CLS 0.1 (Core Web Vitals "good") | LCP under 1.2s on a mid phone, INP under 100ms, the first screen paints without waiting for script | Linear, Vercel |
| D2 | Interaction craft and motion | Feedback on every tap, transitions that explain a change, keyboard, focus, no layout jump | Dead taps, jumps, motion for decoration | Consistent but some taps feel unacknowledged | Every action answers within 100ms, motion carries meaning, full keyboard play | Linear, Superhuman |
| D3 | Information design and density | Words before the first decision, scan path, one idea per block, nothing said twice | Walls of text, competing focal points | Clear hierarchy, some repetition or filler | One focal point per screen, every word earns its place | Stripe, Linear |
| D4 | Learning design | Retrieval, feedback that names the cause, spacing, difficulty that rises, transfer to a real deal | Click-through quiz, the answer can be guessed from form | Solid feedback, flat difficulty | Every miss teaches, mastery is felt, the learner would use the line on Monday | Duolingo, Brilliant |
| D5 | Visual system | Alignment to the rails, spacing rhythm, type ramp, one component per job, icon consistency | Several styles for one job | Mostly consistent, a few one-offs | Every screen looks built from one kit | Vercel (Geist), Stripe |
| D6 | Intuitive flow | Taps and seconds from landing to the first move, wayfinding, recovery after a miss or a refresh | Lost or stuck at any point | Works, but needs reading to navigate | Never a question about where you are or what to do next | Duolingo, Superhuman onboarding |
| D7 | Trust and sourcing | Every fact cited, simulated people disclosed, company claims accurate, tone a sales leader respects | An unsourced or wrong claim | Sourced but uneven | A CRO would put it in front of their team | Gong, Stripe docs |
| D8 | Access and resilience | Contrast, focus order, screen reader names, 200% zoom, reduced motion, refresh mid-meeting | Unusable with a keyboard or at zoom | Works with friction | Passes a full manual WCAG 2.2 AA pass | GOV.UK, Stripe |
| D9 | Polish and finish | Every state designed (hover, focus, pressed, loading, empty, error), optical alignment, icon and type finish, numbers and microcopy, transitions between screens, how the first second looks | Feels like a template: a Loading… screen, default states, uneven gaps, mixed icon weights | Clean and consistent, but generic; nothing you'd screenshot | Every pixel intentional; a designer would screenshot it to show their team | Linear, Things 3, Stripe, Apple |
| D10 | Aliveness and engagement | Does the room feel like people are in it, does each move change something you can see, would you come back tomorrow without being nagged | Static screens, a quiz with portraits | The room reacts, but you could skip it | You feel the meeting turn on your line, and you want the next one | Disco Elysium, Duolingo, Apple Fitness+ |

### 3. Personas

Each finding is filed by one persona. Stay in the persona's lane, so findings land in the dimension where they can be checked.

| ID | Persona | Lens | Main dimensions |
| --- | --- | --- | --- |
| P1 | Web performance engineer (Chrome or Vercel calibre) | What blocks first paint and first input; what ships that the screen doesn't use | D1, D8 |
| P2 | Motion and interaction designer (Linear or Apple calibre) | Does every tap get an answer, does motion explain cause and effect | D2 |
| P3 | Learning designer (Duolingo or Brilliant calibre) | Does each decision build a skill that transfers; is difficulty earned | D4 |
| P4 | Information designer (Tufte or Stripe docs calibre) | Hierarchy, density, saying it once | D3, D5 |
| P5 | SaaS product leader (PLG, activation, retention) | Time to value, the moment a visitor becomes a learner, why they come back tomorrow | D6, D7 |
| P6 | Enterprise AE, the learner | Would I play this between calls, and would I trust it in front of my VP | D4, D6, D7 |
| P7 | Principal product designer (Linear, Airbnb or Apple calibre) | What exactly makes this feel rudimentary, and the smallest set of system moves that makes every screen feel crafted | D9, D5, D2 |
| P8 | Game and narrative designer (Riot, Supergiant or Inkle calibre) | Is there tension, consequence and a reason to play the next meeting; do the people feel like people | D10, D4 |
| P9 | Platform strategist (product-led growth, network effects) | What turns one good drill into a platform sellers and their teams return to; which parts compound | D10, D6, D7 |

### 4. Decided: don't re-propose

These were decided by the product owner, most after an outside review like this one. A finding that proposes one of them is rejected on intake. To argue against one, use the challenge lane (section 5).

| ID | Decided | Source |
| --- | --- | --- |
| G01 | Motion is one CSS vocabulary built from MOTION tokens (screen fade, cascade, press, keycap, answer landing). No animation library (framer-motion, GSAP, Lottie, react-spring), no layoutId glides, opacity and transform only. | PR 209, PR 212, docs/design-system.md section 7 |
| G02 | The action gradient (.btn-lit) is the one primary action per view. Secondary is .btn-quiet. No solid black or ink CTAs. | PR 184, PR 212 |
| G03 | One palette and one type system, both in tokens.ts: Geist for everything in five roles (display, title, heading, body, small) plus the debrief stat; Instrument Serif only for words a person says and the meeting title card (Round 10, Benney 2026-12-13); no uppercase kickers; one fluid capped ramp, 4px grid, light mode only, and a 400/500 weight ceiling in the app. No second palette, no new fonts, no arbitrary sizes. | PRs 60, 183, 209, 212, Round 10 W1; docs/design-system.md |
| G04 | The logo is the Quota mark (two ink bars and a gradient arrow bar), rendered only by <Mark> at 16, 32, 48 or 64px. No letter monograms, no redraws. | PR 59, docs/brand.md |
| G05 | The landing's message and structure are Benney's picks: the headline, the three numbered reasons, one gradient CTA, and the playable hero room under it. Propose craft (speed, motion, alignment) freely; no hero rewrite, new headline, value strips, bento grids, testimonials, logo walls or footer. | PRs 39-43, 53-55, 166-178, 193 |
| G06 | Brevity: no explanatory sentences on screen. Labels and values only; detail nests in a disclosure. Every word has to earn its place, and a fix removes words before it adds any. | AGENTS.md rule 4, PR 15, PR 40 |
| G07 | Performance gamification only: the weekday streak, the deal forecast and verified buyer proof. No gauges, timers, countdowns, combos, strike bars, lifelines, XP, points deltas, confetti or mascots. | docs/game-design-rubric.md, PR 31, AGENTS.md rule 4 |
| G08 | Zero typing: every learner action is a tap or a key. No free text, chat input, voice input or LLM-graded answers in this phase. | AGENTS.md rule 5 |
| G09 | The app is a static export on Vercel (dealmaster.tech) and GitHub Pages (QA). No server, API routes, database or accounts in this phase; progress lives in the browser. | AGENTS.md Commands, PRs 49-52 |
| G10 | People in rooms are roles, never real named executives. Real companies appear only on their cited public posture, with a disclosure that people and numbers are simulated. | AGENTS.md rule 6, PR 185 |
| G11 | Cited facts only. Every company, customer or market claim is dated and sourced and passes the freshness gate. No illustrative or placeholder numbers presented as fact. | AGENTS.md rules 7 and 8, docs/field-signals.md |
| G12 | One decision per screen. Flows are FocusScreen with one footer action; hubs are AppShell with three tabs: Deal, Skills, Settings (Round 9, Benney 2026-12-13: one thread; the path and the brief are one deal page). The Brief is open from day one, one tap from the deal card, and nothing gates reading. | AGENTS.md rules 4 and 11, PR 198 |
| G13 | Say it once. Each fact has one source and one home (dealBrief, castLookup); a buyer quote shows once; secondary state is a collapsed pill, never a permanent row. | AGENTS.md rule 4, PRs 198, 213 |
| G14 | Never repeat questions. A pillar is three drills, a one-screen recap, then the next pillar. No end-of-pillar replay, boss or capstone; one final review closes the course. | AGENTS.md rule 6 |
| G15 | The room is neutral: ink on deep, no layer or pillar colour as a UI accent. Pillar colours mark identity only; violet is never a UI accent. | PR 212, AGENTS.md rule 4 |
| G16 | Art is never fabricated and goes only where it reads at its real size (64px and up). Portraits and awards come from supplied assets; no AI-generated or stock imagery. | PRs 209, 210, 212 |
| G17 | Every fix applies to every path (base and company paths) and every surface of its kind. No one-flagship pilots. | Product owner rule, 2026-11-26 |

Already true, so don't file it as missing: reduced motion is honoured everywhere; the room never asks the same beat twice; a refresh resumes the meeting; the Brief is open from day one; fonts are self-hosted; every factual card carries a dated source.

### 5. Challenge lane

Ambition is not capped by section 4. A reviewer may argue to reverse one decision per persona, as a row with `kind: "challenge"` and `guardrail: "challenge:G07"` (the ID it reverses). It needs:

1. Evidence from this site that the decision costs something measurable (a metric, or a screen where it fails).
2. A benchmark product doing the alternative well, named, with what to look at.
3. The smallest trial that would settle it: one screen, one path, or one metric before and after.

Claude never builds a challenge on its own. Valid challenges go to the product owner as a decision, at most three per run, ranked by impact. A challenge without all three parts is void.

### 5A. Polish stress test (both reviewers, as P7)

The question is not "is it consistent" but "why doesn't this feel world class yet". On every surface you review, run these twelve checks and file what fails. Each failed check is a D9 row with the screen as evidence; three or more surfaces failing the same check is one row with `scope: "every surface of this kind"`.

1. **First second.** What paints first, and does it look intended (no "Loading…", no flash of unstyled or empty frame)?
2. **States.** Hover, focus, pressed, disabled, loading, empty and error each look designed, not default.
3. **Alignment.** Every edge sits on a rail; optical alignment of icons, numbers and text baselines.
4. **Rhythm.** Gaps follow the spacing scale and repeat; nothing feels cramped or floats.
5. **Type finish.** Line lengths, rag, widows, tabular numbers where numbers compare, case and punctuation.
6. **Icons.** One stroke weight, one size per job, centred in their tiles.
7. **Hierarchy.** One focal point per screen; the eye lands on the action in under a second.
8. **Desktop use of space.** At 1440, is the canvas composed, or a phone layout with empty margins?
9. **Transitions.** Moving between screens and states feels continuous, not a hard cut or a jump.
10. **Detail objects.** Portraits, marks, chips and badges are crisp at their size and from one family.
11. **Microcopy.** Labels are short, specific and sound like a sales leader, not a template.
12. **Signature moment.** Is there one moment a designer would screenshot? If not, where should it be?

Close the narrative with a one-line verdict per core surface (landing, path, room, debrief): what makes it feel rudimentary, and the one move that would fix the most.

### 6. Surfaces

Only these routes exist. Anything else is not the product. Dynamic segments are written as `[tier]` and `[mode]`, for example `/room/1/drill-1`, `/concept/2` or `/recap/1`. Add `?preview=1` to open every pillar for review.

- `/`
- `/brief`
- `/brief/pitch`
- `/brief/rivals` (forwards to `/skills`; don't review)
- `/briefing`
- `/cases` (forwards to `/brief`; don't review)
- `/challenge`
- `/competition` (forwards to `/skills`; don't review)
- `/concept/[tier]`
- `/connect`
- `/dashboard` (forwards to `/path`; don't review)
- `/deal`
- `/living`
- `/path`
- `/recap/[tier]`
- `/reps`
- `/review`
- `/room/[tier]/[mode]`
- `/settings`
- `/signals` (forwards to `/skills`; don't review)
- `/skills`
- `/skills/module`
- `/start`

### 7. Baseline (measured 2026-12-09)

Claude's own numbers, so findings can say how far they move them. Local static build, mid phone (390x844, 4x CPU slowdown, Fast 4G), brotli on, median of 3 cold loads (`pnpm perf:probe --browser`). Re-measure on the live site; Vercel's edge may be faster.

| Route | LCP ms | TBT ms | Transferred KB | JS gzip KB |
| --- | --- | --- | --- | --- |
| `/` | 8,392 | 402 | 616 | 844 |
| `/connect` | 2,804 | 99 | 181 | 169 |
| `/start` | 8,312 | 288 | 609 | 824 |
| `/path` | 8,692 | 355 | 649 | 852 |
| `/brief` | 8,416 | 295 | 649 | 843 |
| `/skills` | 8,868 | 338 | 780 | 837 |
| `/room/1/drill-1` | 8,224 | 170 | 630 | 839 |

First contentful paint is about 0.4s, but it paints "Loading…". The headline paints at about 8s, after one 621 KB (gzip) script chunk that every app route shares has loaded. CLS is 0 everywhere. CI now holds these JS numbers as a budget that can only go down.

### 8. Return format

Return one Markdown file: a short narrative (at most 300 words: the three changes that would move the product most, and why), then **exactly one** fenced `json` block in this shape. The values below show the shape only; they are not a finding.

```json
{
  "reviewer": "A",
  "round": 6,
  "site": "https://dealmaster.tech",
  "date": "2026-12-10",
  "scorecard": [
    {
      "surface": "/path",
      "dimension": "D1",
      "score": 2,
      "why": "LCP 4.8s on PageSpeed mobile; the whole curriculum ships before the path paints.",
      "benchmark": "Linear: app shell paints under 1s"
    }
  ],
  "findings": [
    {
      "id": "R6-A-001",
      "surface": "/room/1/drill-1",
      "state": "after the first wrong move",
      "viewport": "390",
      "persona": "P2",
      "dimension": "D2",
      "kind": "upgrade",
      "title": "The lesson arrives in the same frame as the buyer reply",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "390-room-1-drill-1-after-move.png"
        }
      ],
      "current": "After a wrong move the lesson and the buyer reply land together, so the learner reads the rule before the consequence.",
      "proposed": "Let the reply land and hold for one reflect beat, then the lesson rises. Same words, same motion vocabulary.",
      "benchmark": "Duolingo: the correction banner never hides the sentence being corrected",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    }
  ],
  "not_tested": [
    {
      "item": "Recap and final review",
      "reason": "Needs a passed pillar; ran out of time"
    }
  ]
}
```

Rules, checked by machine on intake:

- `id` is `R<round>-A-001` for Grok, `R<round>-B-001` for Antigravity (Gemini), `R<round>-C-001` for Claude's sealed read, numbered in order. Never reuse one.
- `surface` is a route from section 6. `viewport` is `390`, `1440`, `both` or `other`.
- `persona` is P1 to P9, `dimension` D1 to D10. `kind` is `fix` (broken or wrong), `upgrade` (works, could be world class), `challenge` (section 5) or `bet` (a bold platform move: fill `bet` with `thesis`, `synergy`, `trial` and `kill_metric`; see `docs/flywheel/README.md`). A bet that reverses a guardrail also sets `guardrail: "challenge:Gxx"` and `challenge_case`.
- `evidence` needs at least one of: a screen pack file name (`1440-path.png`), your own capture of the live site (attach it, give its file name), a URL on dealmaster.tech, or a `metric` with `name`, `value`, `unit` and `tool` (PageSpeed Insights, WebPageTest, Chrome DevTools, axe). A `quote` is exact on-screen text.
- **Never name a file, component, class or function from the code in the finding's text.** Rows that do are void. Describe what is on screen and what should be. A reviewer with repo access may point at code in the optional `code_ref` field, and only there.
- `title` at most 12 words, `current` at most 30, `proposed` at most 45. Say what the proposal replaces or removes. A proposal that only adds words or elements must say why nothing can go instead.
- `impact`: 3 moves a dimension score by a full point on a core surface (landing, path, room); 2 moves it on one surface; 1 is polish. `effort`: S under a day, M a few days, L more.
- `scope` is your best guess: `this surface`, `every surface of this kind`, or `every path`.
- `guardrail` is `clear` after you check section 4, or `challenge:Gxx`.
- `scorecard` scores each surface you reviewed on each dimension you cover, with one line of why and the benchmark you compared it to.
- Anything you could not test goes in `not_tested` with the reason, never as a finding.

### 9. What gets adopted

Claude reproduces every row on the built app before acting, so the rows that land fastest are the ones easiest to verify: a metric with its tool, a screen with the exact state named, one change per row. Adopted work ships on every path, not one, and each recurring theme becomes a CI gate so it can't come back. Each run publishes each reviewer's adopt rate (adopted or queued over rows filed) and void rate. The target is 60% adopted and under 10% void.

### 10. System vocabulary

Use these names in `proposed` so a change lands in the system, not on one screen. They are design terms, not files.

- **Type roles** (one fluid ramp, capped at 1440, Geist): display, title, heading, body, small, plus stat (the debrief number) and stage (the line a person says, the only serif).
- **Spacing**: a 4px grid (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96) plus tap (44px), node (72px), section (vertical rhythm).
- **Frames**: page 1440, reading measure 560, stage 736, options 896, sheet rail 352, nav 240.
- **Colour jobs**: paper and deep surfaces; ink, charcoal, slate text; the ink primary action (.btn-primary, one per view); profit green (done, verified); leak red (misses); four pillar colours for identity only.
- **Radii**: field 8, tile 12, panel 16, bubble 20, card 28, full.
- **Motion**: durations instant 100, quick 160, morph 220, rise 240, pop 320, bar 500; one ease (settle); moves: screen fade, cascade, press, keycap, answer landing; the room's reveal beats (thinking, read, reflect, hold, stagger) capped at 3.5s a turn.
- **Room parts**: cast strip, conversation, stage line, three or four moves, posture word, deal ledger (signals to win), forecast, catch the line, debrief, deal memo.
<!-- /10x:framework -->
