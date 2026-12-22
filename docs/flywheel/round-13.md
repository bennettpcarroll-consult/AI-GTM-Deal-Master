# Round 13: the deal and the market, two tabs that feed each other

Dec 14, 2026 · @Benney

## For Benney: how to run this round

This page is the task for the outside model. Paste the whole page; everything from Part 1 down is addressed to the reviewers. The way of working is in `docs/flywheel/README.md`. Like Round 12 this round has **two reviewers**: Grok plays the product as a veteran enterprise seller and checks the market against the live world, and Claude reads the repo and the content underneath. Parts 1 to 3 and 5 to 7 are shared; Part 4 splits the lanes. A finding both file independently (2 of 2) is built first.

1. **Grok (Reviewer A).** Paste this page and attach the screen pack in project files `flywheel-r13/screen-pack/` (at least `journey/`, the `mid-deal-*` shots and the two logs). Kick off: *"You are Reviewer A. Execute this round. Play https://dealmaster.tech from a fresh start as an enterprise AI seller with fifteen years in banking: run meeting 1, then open Skills and the Deal page's Competitive, Market and Regulation chips. Check our market, regulation and competitive content for one real matchup (Anthropic vs OpenAI in Australian banking) against what is true today, design three modules, and return the Markdown in exactly the Part 6 format, with your screenshots attached."* Save its answer as `docs/flywheel/round-13-grok.md`.
2. **Claude (Reviewer C)** has written its read, sealed in project files `flywheel-r13-claude-sealed/`. Don't give it to Grok.
3. **Cross-examination (optional, about five minutes).** Once both reads are in, give Grok Claude's sealed read with: *"This is the other reviewer's read. Return at most five rebuttals in the Part 6B format: what it got wrong, what it missed in your lane, and the one idea of its you would build first."* Save as `round-13-grok-x.md`.
4. Bring the file back to Claude for the intake, the convergence matrix, the synthesis and a build in waves.

## Part 1. Mission

Deal Master (https://dealmaster.tech) is a zero-typing simulator where enterprise sellers learn how AI really gets bought. One account runs across twelve meetings: a huddle before each, a scripted buyer meeting with a committee of four or five people where every move is graded on what the buyer says back, a debrief, then back to the Deal page. Round 12 (Dec 14) turned the Deal page into one deal: one board of the eight MEDDPICC signals, a stage that moves on named exit criteria, and one timeline of twelve meetings.

The owner's brief for this round, in his words: *"Simplicity, clarity, brevity, and intuitiveness of the platform are our ongoing North Stars ... I like the deal snapshot at the top. It's largely abstracted what a lot of the skills tab would be. And so the skills tab now is totally redundant. Instead, I want to redesign the skills and deal synergy so that the deal page is very much focused on the deal and the progression of the enterprise sales process. And then on the skills and development tab, there is the market, the regulation, the competitive dynamics as more actionable training modules. ... the skills tab is where you really deeply understand the regulation of the market, the compliance and competitive dynamics of, let's say, OpenAI versus Anthropic in the financial services and banking category in Australia, where you can really get that rich commercial and competitive context in engaging in actionable modules that will then reinforce the actual customer deal flow. ... redesign them so that they're complementary and seamlessly integrated whilst not being duplicative and redundant, overly repetitive."*

What he wants, and the standing bar:

- **Two tabs, two jobs.** The **Deal** tab is the account: where it stands, who is in it, what it needs next, the meetings. The **Skills** tab is the world the account lives in: the market, the regulation and compliance, the competitive dynamics, taught as **actionable modules**, not reference pages.
- **Complementary, not duplicative.** Nothing appears on both tabs in two shapes. Each fact has one home (G13).
- **The synergy is the point.** A module must make the next meeting go better, and the deal must tell you which module matters now. Name the wire between the two, both ways.
- **Rich and real.** "OpenAI versus Anthropic in Australian banking" is the bar: specific to your seat, layer, industry and region, commercially sharp, and cited (G11). Generic sales theory fails this bar.
- **North stars, every round:** simplicity, clarity, brevity, intuitiveness. Every finding says what it removes.
- **Every path.** The fix lands on all 12 industries × every company seat, not one demo path (G17).
- Standing bar: elite enterprise, gamified; one decision per screen; zero typing.

Wear one hat on top of your persona: **an enterprise AI seller with fifteen years in regulated industries, now a first-line leader who builds the team's enablement.** Benchmarks for that hat: competitive enablement (Klue, Crayon), sales readiness and practice (Highspot, Seismic, Mindtickle, Second Nature, Hyperbound), Force Management's Command of the Message, and how the best AEs actually prepare for a bank's risk committee.

## Part 2. Where the product is now

Measured on `main` after Round 12 (PRs 292 to 294, Dec 14). The screen pack's `journey/` follows the one primary action from the landing page through the first three meetings and the deal review into meeting 4, on Anthropic × Banking & FSI, then shoots every reference screen mid-deal (`*-mid-deal-*`).

**The Deal tab (`/path`), top to bottom:**

| Block | What it holds |
| --- | --- |
| Mission control | Industry · Meeting N of 12; the meeting's anchor sentence; one action (Prep meeting N); Stage with the signals it still needs; the deal board (eight MEDDPICC signals: Open, Heard or Proven, with the buyer's words) |
| What's at stake | The veto holder and why; the rival in the deal and your pivot |
| Intel chips | **Competitive** (the rival: they'll hit you on, their gap, your pivot, the ask; other rivals; All battlecards →), **Market** (your value frame, where you win, where you're exposed; How it's bought; Pitch and proof →; Market briefing →), **Regulation** (the rules the industry demands; Paper process (4); Account and people →) |
| Timeline | Twelve meetings, the stretch you are in open, done and ahead folded |

**The Skills tab (`/skills`), top to bottom:**

| Block | What it holds | Where it points |
| --- | --- | --- |
| Daily reps | Missed moves due again, plus market cards | `/reps` |
| President's Club | 3 wins to qualify, 0/3 | nothing |
| Five layer trophies | One per AI layer, the best path's progress | `/path` or `/start` |
| Four skill families | Sales fundamentals (6 skills), MEDDPICC (8), Consumption selling, Executive selling (locked by meeting). Each skill: a level and a talk track (strong move, weak move, proof) | **Practice → opens a meeting in the deal room** |
| Deal equity chart | Your deal's curve against your best | nothing |
| Six-axis diagnostic | Six skill axes | nothing |
| Proof dossier | A shareable record of wins | share |

**What a seller would notice first (facts, not findings; argue with them):**

- **Skills has no content of its own.** Every block is a second view of the deal: progress (trophies, President's Club, equity chart, six axes, dossier), or the same meetings (every **Practice →** opens a deal meeting). The MEDDPICC family lists the same eight signals the deal board now shows.
- **The market lives on the Deal tab.** The Competitive, Market and Regulation chips are reading, not deal state, and they sit between the deal board and the timeline. Behind them sit seven reference routes reached only from those links: `/brief` (account and people), `/brief/pitch`, `/brief/rivals` (battlecards), `/briefing` (market briefing), `/signals`, `/competition`, `/cases`.
- **The rich content exists, mostly as pages to read:**
  - `curriculum/competition.json`: 37 companies across the five AI layers, each with its pitch, where it wins, where it is exposed, head-to-head counters, the question to ask, and 52 dated, sourced facts.
  - `curriculum/verticals/*.json`: 12 industries, each with five regulatory and risk demands, four paper-process blockers, the buying committee, the veto holder and why, the dominant friction and the value frame.
  - `curriculum/acumen.json`: 24 cited multiple-choice cards in four domains (regulatory, industry P&L, market context, competitor dynamics), e.g. "An Australian bank's risk lead cites APRA CPS 230 during your AI security review. What is their primary contractual demand?" Today they only appear mixed into daily reps.
  - `curriculum/field_signals.json`: 348 cited customer wins and expansions, tagged by layer, industry and skill.
  - `curriculum/cases.json`: 10 bespoke ANZ case files (Commonwealth Bank, Telstra, Westpac and others) on public posture.
- **The deal already uses some of it:** the rival in "What's at stake", the veto holder's reason, the buyer's lines in the room. Nothing tells the seller "learn this before meeting 4", and nothing in the room rewards having learned it.
- **The room never tests market knowledge as market knowledge.** A move about APRA or a rival's weakness is graded as a sales move; a miss on it returns as a daily rep, not as a gap in what you know about the market.

**Shipped in Rounds 7 to 12, so don't file it:** one deal board of eight signals; the stage on named exit criteria; meetings 1 to 12 on one timeline; the Deal page's one action and Just now; intel as chips (the chips themselves are open for this round); one huddle; the anchor sentence carried from huddle to debrief; nav Deal · Skills · Settings (the names are open for this round, three tabs stay); one type system; reading pace in the room.

**Still closed:** typing or free text (G08), timers or a clock on the player (G07), animation libraries (G01), uncited claims or placeholder numbers (G11), named real executives as personas (G10), the spoken voice, a left rail, confetti and mascots. Never repeat a question (G14): a module may not re-ask a question the room or the reps already asked.

## Part 3. The questions for this round

Answer these in your narrative.

1. **What is each tab for?** In one sentence each: the Deal tab's job and the Skills tab's job. Then list every block on both tabs today and say which tab it belongs on, or that it goes.
2. **What is a module?** The unit a veteran would build for a seller who has a bank's risk committee in three days: how long, what shape (read, decide, practise), what it leaves the seller with, how it is scored, and how it differs from a daily rep and from a deal meeting.
3. **What is the catalogue?** For one seat, layer, industry and region (Anthropic × Banking & FSI in Australia), list the modules a top AE would want, under Competition, Regulation and Market. Which exist in the content already, which are missing, and which are stale or wrong?
4. **What is the wire?** How the deal pulls a module (the next meeting needs Competition and Cognition is in the deal: which module, where it is offered, at what moment) and how a module pays back in the room (a move, a line, a buyer reaction, a debrief credit). Both directions, without a gate that blocks the deal.
5. **Where does progress live?** Trophies, President's Club, the equity chart, six axes and the dossier: does any survive, on which tab, and as what?
6. **What leaves the Deal tab?** The three intel chips, the seven reference routes, "What's at stake": what stays as a deal fact, what moves into a module, what goes.
7. **What is the smallest version that proves the synergy?** One module type, built from content that exists, wired to one moment in every deal.
8. **Is it true?** For the AU banking matchup, which of our claims (APRA CPS 230 and CPS 234, the regulator's position on AI, data residency, who is winning which banks, Anthropic, OpenAI, Google and Microsoft's local posture) are current, which are stale, and what is missing.

## Part 4. Your lane (split, not duplicated)

### Reviewer A: Grok (the market as a veteran sells it, and the provocations)

You can't see the code. You play the live site and you can check the live world. Your job is what only a veteran seller with current market knowledge can judge: whether the market, regulation and competitive content would make a real AE better in a real bank, whether it is true today, and what shape of module they would actually use the night before a meeting.

| Run | What | Personas |
| --- | --- | --- |
| A1 | **Two tabs, five seconds.** Fresh start, play meeting 1, land on the Deal page. Then open Skills. For each tab: what is it for, what would you do next, what did you see twice? Every repeat is a finding. | P5, P6 |
| A2 | **The night before.** You meet a bank's risk committee on meeting 4. Use only the product to prepare. What did you find, where, in how many taps, and what was missing that you would have looked up elsewhere? | P6, P3 |
| A3 | **Fact-check the matchup.** Anthropic vs OpenAI (and Google, Microsoft) in Australian banking and FSI, as of today: regulation (APRA CPS 230, CPS 234, any AI guidance, privacy reform, data residency), who has which banks, each vendor's local posture and weak spot. Compare with what the product says on the Competitive, Market and Regulation chips, the battlecards and the briefing. Cite every source with a date. Mark each product claim current, stale, wrong or missing. | P9, P3 |
| A4 | **Design three modules.** One each for Competition, Regulation and Market, for the A3 matchup. For each: the moment the deal would offer it, the screens (at most five, zero typing), the questions with the right answer and why, what the seller carries into the room, and how a buyer in the room would react differently because of it. | P8, P9 |
| A5 | **The market bar.** Three products or programmes sellers use in 2026 for competitive or regulatory readiness (e.g. Klue, Crayon, Highspot, Mindtickle, Second Nature, Hyperbound, a bank's own vendor-risk onboarding) and what Skills should steal or avoid from each. Cite what you checked. | P9, P5 |
| A6 | **Phone.** A1 and A2 at phone size. | P6, P2 |
| A7 | **Provocations.** Three bets that make the two tabs one experience without merging them. At least one removes a block or a route. | P8, P9 |
| A0 | **Scorecard.** Score `/path`, `/skills`, `/reps`, `/brief/rivals` and `/briefing` on D3, D4, D6, D7, D9 and D10. | all |

Attach your screenshots named `A-<run>-<n>.png` and cite them in `evidence`. Also write **three tests for the two tabs** (Part 6B): plain checks any redesign must pass when played, such as "a seller can say in five seconds which module the next meeting needs".

### Reviewer C: Claude (the content and the wiring underneath, sealed)

Claude reads the repo, the curriculum and every past decision, and seals its read before Grok's arrives. Its job is the machinery: what content exists, where each block computes from, and the smallest structure that gives each tab one job and wires them together.

| Run | What | Personas |
| --- | --- | --- |
| C1 | **Block inventory.** Every block on Deal, Skills and the seven reference routes: what it computes from, what it repeats, what it alone holds. Mark every pair that says one idea twice. | P4, P7 |
| C2 | **Content inventory.** competition.json, verticals, acumen, field signals, cases, plays: coverage per layer, industry, seat and region; what is a page, what is a question; freshness. Where is the gap between what exists and a module catalogue for every path? | P3, P9 |
| C3 | **The module.** Spec one module type built from existing content: its shape, scoring, how it avoids repeating any question (G14), and how it scales to every path without hand-writing 12 × 37 modules. | P7, P8 |
| C4 | **The wire.** Spec both directions: the deal's next meeting pulls a module (from targets, the rival, the veto, the industry), and a module pays back in the room and the debrief. Name the data each step reads. | P6, P8 |
| C5 | **Subtraction.** What leaves each tab, which routes fold or go, what happens to progress and reps. | P4, P5 |
| C6 | **Provocations.** At least two system-level ideas that remove more than they add. | P9, P8 |
| C0 | **Scorecard.** Same surfaces and dimensions as A0. | all |

Describe the screen in each finding's text; point at code only in the optional `code_ref` field. Also write **three predictions** (Part 6B): the felt failures a veteran seller will still find after the redesign ships.

**Screen pack** (project files `flywheel-r13/screen-pack/`, built from `main` on Dec 14, after PR 294; read `INDEX.txt`):

- `journey/` meetings 1 to 3, the deal review and into meeting 4 on Anthropic × Banking & FSI, played by following the one primary action from the landing page, at `1440x900` and `390x844`, with `journey-1440.txt` and `journey-390.txt`. The last ten shots at each width (`*-mid-deal-*`) are the Deal page, Skills (every family open), reps and the seven reference routes, taken mid-deal.
- `platform/` every learner surface at `390x844` and `1440x900`, full page, fresh player on the default layer.

## Part 5. Creative tension: the rules of this round

1. **You are one of two, sealed.** Agreement only counts when it is independent, so don't hedge toward what you think the other will say.
2. **Subtract first.** Every proposed change says what it removes: a block, a route, a counter, a name. A finding that only adds needs a reason a sales leader would accept in one line.
3. **Market truth over pixels.** At least half your findings name a market, regulatory or competitive fact, or the wire between a module and a deal moment, in `current` or `proposed`. Type, colour and spacing are out of scope unless they hide one.
4. **File at least three bets, at most five** (`kind: "bet"`, Part 6), with `thesis`, `synergy`, `trial` and `kill_metric`. A bet both reviewers file licenses a bold build. A bet may cross a guardrail as a challenge (`guardrail: "challenge:Gxx"` plus `challenge_case`).
5. **Kill a darling.** Name one block, route or concept that should go and what removing it frees.
6. **Steelman against yourself** in at most 60 words, and **predict the blind spot** of the other reviewer in one line.
7. **Push the other lane.** Grok writes three tests the two tabs must pass; Claude writes three felt failures it predicts. In the cross-examination each answers the other.
8. **Read the seams.** At least four findings sit on a seam between the two tabs or between a module and a meeting; name both in `state` (for example "Skills module to meeting 4 huddle").
9. **Evidence or it didn't happen.** Every finding cites a screen, a journey stop, a live URL, a dated source or a measured time.
10. **Every path.** Say which paths you checked; a rule that holds on one path only is weak.

## Part 6. Return format

One Markdown file:

1. **Narrative**, at most 600 words, under these headings: *Verdict*, *Two tabs, two jobs*, *What a module is*, *The catalogue* (one matchup), *The wire*, *Is it true*, *What leaves each tab*, *The smallest version*, *Bets ranked*, *Kill a darling*, *Steelman against my top bet*, *What the other reviewer will miss*.
2. **Part 6B, a short list.** Grok: *Tests for the two tabs* (three lines) and *Fact-check* (a table: claim, where shown, verdict current/stale/wrong/missing, source with date). Claude: *Predicted felt failures* (three lines). In the cross-examination file only: *Rebuttals* (at most five, each one line on what is wrong or missing and one line on what to do instead) and *Build first* (one idea of the other reviewer's).
3. **Exactly one** fenced `json` block in the shape of the framework's section 8 (below), with these changes for this round:
   - `round` is `13`. `reviewer` is `"A"` (Grok) or `"C"` (Claude). IDs are `R13-A-001` or `R13-C-001`, numbered in order.
   - At most 25 findings, at least 3 bets, at least 8 on D4, D6 or D10 (the deal, the journey and the learning that feeds it), at least 4 on D3, and at least 4 on a seam (rule 8).
   - Keep each `title` under 12 words and each `current` and `proposed` under 60 words.
   - Personas run P1 to P9 and dimensions D1 to D10.
   - `challenge_case` is one string, not an object.
   - The room's surface is `/room/[tier]/[mode]`; the huddle and the debrief are the room's first and last screens, so file them on that surface with `state` naming which.

A bet row looks like this (from Round 7; use the Round 13 ids). The values show the shape only; don't file this one.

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

## Part 7. The shared framework (the bar both reviewers score against)

The framework's own example in section 8 is from Round 6; use the Round 13 rules in Part 6 for ids and counts.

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
