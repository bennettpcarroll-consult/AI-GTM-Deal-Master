# Round 12: one deal, end to end

Dec 14, 2026 · @Benney

## For Benney: how to run this round

This page is the task for the outside model. Paste the whole page; everything from Part 1 down is addressed to the reviewers. The way of working is in `docs/flywheel/README.md`. This round has **two reviewers, not three**: Grok plays the deal from the outside, and Claude reads it from the inside. Parts 1 to 3 and 5 to 7 are the shared foundation both work from; Part 4 splits the lanes. With two reviewers, a finding both file independently (2 of 2) is built first, and a finding one files is weighed on its evidence in the synthesis.

1. **Grok (Reviewer A).** Paste this page and attach the screen pack in project files `flywheel-r12/screen-pack/` (at least `journey/` and its two logs). Kick off: *"You are Reviewer A. Execute this round. Play the live site at https://dealmaster.tech from a fresh start as a first-line sales leader would: run the whole of pillar 1 and the first meeting of pillar 2, keep a MEDDPICC scorecard of the deal as you go, and return the Markdown in exactly the Part 6 format, with your screenshots attached."* Save its answer as `docs/flywheel/round-12-grok.md`.
2. **Claude (Reviewer C)** has written its read, sealed in project files `flywheel-r12-claude-sealed/`. Don't give it to Grok.
3. **Cross-examination (optional, about five minutes).** Once both reads are in, give Grok Claude's sealed read with: *"This is the other reviewer's read. Return at most five rebuttals in the Part 6B format: what it got wrong, what it missed in your lane, and the one idea of its you would build first."* Save as `round-12-grok-x.md`.
4. Bring the file back to Claude for the intake, the convergence matrix, the synthesis and a build in waves.

## Part 1. Mission

Deal Master (https://dealmaster.tech) is a zero-typing simulator where enterprise sellers learn how AI really gets bought. You sit in a scripted buyer meeting with a committee of four or five people, and every move you pick is graded on what the buyer says back. One account runs across four pillars of three meetings each: a huddle before each meeting, the meeting, a debrief, then back to the Deal page for the next one, with a recap at the end of each pillar.

The owner's brief for this round, in his words: *"I'm still worried about the seamlessness, integration, and general togetherness of the platform. It still feels a little bit confusing, a little bit disjointed, and a little bit cognitive overload. I still think we can refactor it down even further. ... Dig beyond any of the surface level aesthetics that we're working on, anchored in enterprise sales excellence and deal flow best practices, to really hone in, refine, and unlock all of the key deal flow that's lost in the current UI. I want there to be a masterful understanding of path, journey, UX, UI progression, deeply anchored in enterprise sales, deal flow, and deal execution, MEDDPICC best practices. And I want there to be a fine-tooth comb end-to-end where you're able to proactively identify friction, confusion, and Frankenstein composition."*

What he wants, and the standing bar:

- **Below the surface.** Rounds 7 to 11 fixed type, layout, timing and the room's conversation. This round asks whether the product's *model of a deal* is right, and whether every screen expresses that one model. Aesthetic findings are out of scope unless they hide deal flow.
- **Deal flow, not curriculum flow.** A real enterprise deal moves through stages with exit criteria, a growing buying committee, a mutual plan, proof that accumulates, and risk that is named and retired. The learner should feel that deal move, meeting by meeting, and know at every moment where it stands, what it needs next and why.
- **MEDDPICC as the spine.** The eight signals (Metrics, Economic buyer, Decision criteria, Decision process, Paper process, Identify pain, Champion, Competition) are how a sales leader inspects a deal. Judge whether the product uses them the way a great first-line manager would in a deal review, or only as labels.
- **Refactor down.** Fewer concepts, fewer counters, fewer screens, fewer names for the same thing. Every finding says what it removes.
- **Frankenstein composition.** Name every place where two systems built at different times show the same idea in different words, numbers or shapes.
- **Every path.** The fix lands on all 6 verticals × every company seat, not one demo path.
- Standing bar: elite enterprise, gamified; brevity and craft; one decision per screen; zero typing.

Wear one hat on top of your persona: **a first-line sales manager running a deal review** (MEDDPICC, stage exit criteria, mutual action plan, multithreading, forecast hygiene). Benchmarks for that hat: Force Management's Command of the Message and MEDDPICC deal reviews, Winning by Design's bowtie, Gong and Clari deal boards, Salesforce opportunity stages with exit criteria.

## Part 2. Where the product is now

Measured on `main` after Round 11 and PR 289 (Dec 14), by following the one primary action from the landing page to the first meeting of pillar 2 on Anthropic × Banking & FSI (the screen pack's `journey/`, 34 stops at each width; the logs say which button each stop pressed).

**The journey as built (`journey/journey-1440.txt`):**

| Stop | Screen | What it does |
| --- | --- | --- |
| 1 | Landing `/` | "Start a live deal →" |
| 2 to 4 | Setup `/start` | Pick the layer, the company you sell for, the industry; "Start my path" |
| 5 | Deal page `/path` | Mission control (industry · meeting · pillar line, the meeting's anchor, Prep meeting 1, Stage / Signals / Meeting), the veto holder and the rival on the right, Competitive · Market · Regulation chips, then the pillar list: four pillars, each with three meetings and a recap |
| 6 | Huddle (in `/room/1/drill-1`) | The committee's four faces, the anchor again, your SE asks "How do we open?", two plans to pick, "Walk in" |
| 7 to 10 | The meeting | Title card, then 5 to 7 moves; header: pillar and meeting, Brief, phase progress ("Value and risk · 3 of 7"), the anchor again, signal chips (Metrics, Buyer), #call-backchannel |
| 11 | Debrief | The line you won, the anchor answered, Deal stage / Trust / Signals, move by move, how you left the room, the follow-up, buyer proof, skills built, who joins next, Continue |
| 12 to 30 | Meetings 2 and 3 | Same loop. The script walks out of meeting 3 once (stop 24: "Walked out at move 3", Try again) |
| 32 | Recap `/recap/1` | "Qualify before you pitch.", Drills 3/3, Signals 6 verified, First time 2/3, missed moves go to daily reps, Deal memo quotes, Start Pillar 02 |
| 33 | Deal page | Pillar 2, "Meeting 1 · Value Challenger", a new anchor, Just now from meeting 3 |

**What a sales leader would notice first (facts, not findings; argue with them):**

- **Three progressions run side by side.** Curriculum pillars named for seller roles (Deal Inspector, Value Challenger, Consumption Architect, Enterprise AI Closer); a forecast stage (Pipeline, Best case, Commit, Closed won) that moves on the share of proof slots filled; and meetings numbered 1 to 3 that restart every pillar. The deal stage read "Pipeline" through all of pillar 1, including after a clean meeting 1, and jumped to "Best case" on the pillar 2 Deal page.
- **Signals are counted three ways.** The room header shows this meeting's two targets as chips; the debrief shows "2 / 2"; the Deal page shows "6/22", where 22 is every (pillar, signal) pair the 12 meetings target; the recap says "6 verified". MEDDPICC has eight signals. No screen shows the eight as one board.
- **The same signals are re-proven pillar by pillar.** Pillar 1 targets M+EB, DC+DP, Champion+Paper. Pillar 2 targets Pain+M, EB+DC, Pain+Competition. Pillar 3 Paper+DP, EB+Competition, M+Pain. Pillar 4 EB+M, M+DC, Champion+Pain. Metrics is a target in all four pillars and Economic buyer in all four; Identify pain first appears in pillar 2; Competition first in pillar 2, though the rival shows on the Deal page from the first screen.
- **The anchor sentence is said in four places before you speak** (Deal page, huddle, title card, room header), and pillar 2's first anchor ("Leave with the pain, in their words and a number they will be measured on") asks for a number pillar 1 already won.
- **Names for one thing:** meeting / drill / step ("3 of 3 drills" on the recap, "Meeting 3 of 3" in the room, "0/4" steps on the pillar); Brief (a button in the room) / huddle / prep ("Prep meeting 1"); Deal memo / follow-up / call notes / buyer proof.
- **No mutual plan, no close plan.** Nothing shows the agreed next step with the buyer, a date, or the path to signature as an object that grows across meetings. The debrief's follow-up and the recap's Deal memo are the nearest things.
- **Where the reps go.** Missed moves come back in "daily reps", a link under the Deal page's intel chips when moves are due, and a line on the recap.

**Shipped in Rounds 7 to 11 and PR 289, so don't file it:** one huddle (the Strategy Room and the pre-meeting briefing are gone); one anchor sentence carried from huddle to debrief; nav Deal · Skills · Settings; no left rail; one type system (Geist sans in five roles, serif only for spoken words and the title card); the Deal page's mission control with Just now and one action; intel as chips; reading pace in the room (no verdict word or Continue on a strong move); the debrief leads with the line you won; joiners named in the huddle.

**Still closed:** typing or free text (G08), timers, countdowns or a clock on the player (G07), animation libraries (G01), the spoken voice (off since Dec 13), the left rail, the Strategy Room, a rewind button, a gradient CTA, the "X hears" paraphrase, confetti and mascots.

## Part 3. The questions for this round

Answer these in your narrative.

1. **What is this deal's spine?** If a sales leader drew this account on a whiteboard, what progression would they draw: stages, signals, people, a plan? Which of the three progressions above should be the one the learner sees, and what do the other two become?
2. **Where is deal flow lost?** Walk the journey stop by stop and name each moment a real deal would have moved (a stage gate, a new stakeholder, a commitment, a risk named or retired, a mutual next step) and the screen didn't show it, or showed it as a number with no meaning.
3. **Is MEDDPICC used the way a great manager uses it?** Proven once and then tested, or re-proven every pillar? Inspected as one board, or scattered across chips, counts and recaps? What would a deal review screen look like in this product, and where does it live?
4. **What is said twice, and what is said nowhere?** List every repeat (the anchor, the stage, the signals, the cast, the rival) and every gap (the plan, the stage exit criteria, the risk ledger, the next step the buyer agreed).
5. **Where is the Frankenstein?** Every place two systems show one idea in different words, numbers or shapes. Name both sides and which survives.
6. **What does each screen exist for?** For landing, setup, Deal page, huddle, room, debrief, recap, reps, Skills, Brief and Settings: the one job in a deal, whether it earns a screen, and what merges or goes.
7. **What is the smallest refactor?** If you could cut half the concepts on the learner's side, which go, and what single object or screen carries the deal from the first meeting to closed won?
8. **Is the pillar boundary a seam or a cliff?** From the last debrief of pillar 1 through the recap into pillar 2's first huddle: what carries, what restarts, what is asked again.

## Part 4. Your lane (split, not duplicated)

### Reviewer A: Grok (the deal as a seller lives it, and the provocations)

You can't see the code. You play the live site from a fresh start, as a sales leader who has run hundreds of deal reviews, and you know what the best sales tools and simulations do in 2026. Your job is what only a player can judge: where you lost track of the deal, where you had to think about the product instead of the buyer, and what a great manager would never let a rep skip.

| Run | What | Personas |
| --- | --- | --- |
| A1 | **The deal review.** Play all of pillar 1 (three meetings and the recap) and the first meeting of pillar 2. After each meeting, write the MEDDPICC scorecard you would hold as the AE (each signal: unknown, claimed, proven in the buyer's words) and the deal stage you would forecast. Then compare it with what the product told you. Every gap is a finding. | P6, P3 |
| A2 | **Where did the deal go?** At each stop, answer in five seconds: what stage is this deal in, who is the economic buyer, who is my champion, what is the next step the buyer agreed, what kills this deal. Mark each answer found, wrong or missing, with the screen. | P6, P5 |
| A3 | **The second meeting cold.** Close the tab after meeting 1. Come back and open the site. How long until you know where the deal stands and what meeting 2 must achieve? Count taps, seconds and screens. | P5, P6 |
| A4 | **The pillar cliff.** From the last debrief of pillar 1, through the recap, to the first huddle of pillar 2. What carried, what restarted, what was asked again? | P6, P8 |
| A5 | **The market bar.** Name three tools or programs sellers use in 2026 for deal execution or practice (a deal board, a revenue platform, a role-play trainer, a methodology programme) and what each does that Deal Master's deal view should steal or avoid. Cite what you checked. | P9, P5 |
| A6 | **Phone.** A2 and A3 at phone size. | P6, P2 |
| A7 | **Provocations.** Three bets, each from a real sales practice or product you can name, that make the deal feel like one deal. At least one removes a screen or a progression. | P8, P9 |
| A0 | **Scorecard.** Score `/path`, the huddle and the room (`/room/[tier]/[mode]`), the debrief (the room's last screen) and `/recap/[tier]` on D3, D4, D6, D7, D9 and D10. | all |

Attach your screenshots named `A-<run>-<n>.png` and cite them in `evidence`. Also write **three tests for the deal** (Part 6B): plain checks any redesign must pass when played, such as "at any screen, a rep can name the deal's stage and next agreed step in five seconds".

### Reviewer C: Claude (the deal model underneath, sealed)

Claude reads the repo, the curriculum and every past decision, and seals its read before Grok's arrives. Its job is the machinery: the data model of a deal, where the screens contradict it, and the smallest structure that removes the contradictions.

| Run | What | Personas |
| --- | --- | --- |
| C1 | **Deal model inventory.** Every progression, counter and status the learner sees (pillar, meeting, step, drill, stage, signals, trust, posture, forecast, streak, reps), where each is computed, what it means, and which screens show it. Mark every pair that says one idea two ways. | P4, P7 |
| C2 | **MEDDPICC map.** For each of the eight signals across all 12 meetings: where it is a target, where it is proven, where it is shown, and whether a later meeting tests it, deepens it or simply asks for it again. Check every vertical and seat, not one path. | P3, P6 |
| C3 | **Surface audit.** Every learner route and component: its one job in a deal, what it repeats, what it alone holds. Propose what merges or goes, and count what a learner sees before the first move and between meetings. | P4, P5 |
| C4 | **The spine.** Propose one deal object (stage with exit criteria, the eight signals, the committee, the mutual plan, the risks) computed from data the product already has, and spec how the Deal page, huddle, room header, debrief and recap each read from it, top to bottom. | P7, P8 |
| C5 | **The pillar seam and the curriculum.** What the four pillars teach versus what a deal needs at that stage; which targets repeat without escalating; how the boundary should carry the deal across. | P3, P8 |
| C6 | **Provocations.** At least two system-level ideas that remove more than they add. | P9, P8 |
| C0 | **Scorecard.** Same surfaces and dimensions as A0. | all |

Describe the screen in each finding's text; point at code only in the optional `code_ref` field. Also write **three predictions** (Part 6B): the felt failures a sales leader will still find after the spine ships.

**Screen pack** (project files `flywheel-r12/screen-pack/`, built from `main` on Dec 14, after PR 289; read `INDEX.txt`):

- `journey/` the whole of pillar 1 and the first meeting of pillar 2 on Anthropic × Banking & FSI, played by following the one primary action from the landing page, at `1440x900` and `390x844` (34 stops each), with `journey-1440.txt` and `journey-390.txt` saying what each stop pressed. Meeting 3 includes a walk-out and a retry.
- `platform/` every learner surface at `390x844` and `1440x900`, full page, fresh player on the default layer.

## Part 5. Creative tension: the rules of this round

1. **You are one of two, sealed.** Agreement only counts when it is independent, so don't hedge toward what you think the other will say.
2. **Subtract first.** Every proposed change says what it removes: a screen, a counter, a name, a progression. A finding that only adds needs a reason a sales leader would accept in one line.
3. **Deal flow over pixels.** At least half your findings name a deal moment (a stage gate, a signal, a stakeholder, a commitment, a risk) in `current` or `proposed`. Type, colour and spacing findings are out of scope unless they hide one.
4. **File at least three bets, at most five** (`kind: "bet"`, Part 6), with `thesis`, `synergy`, `trial` and `kill_metric`. A bet both reviewers file licenses a bold build. A bet may cross a guardrail as a challenge (`guardrail: "challenge:Gxx"` plus `challenge_case`).
5. **Kill a darling.** Name one screen, counter or concept that should go and what removing it frees.
6. **Steelman against yourself** in at most 60 words, and **predict the blind spot** of the other reviewer in one line.
7. **Push the other lane.** Grok writes three tests the deal must pass; Claude writes three felt failures it predicts. In the cross-examination each answers the other.
8. **Read the seams.** At least four findings sit on a seam between two experiences; name both in `state` (for example "recap to pillar 2 Deal page").
9. **Evidence or it didn't happen.** Every finding cites a screen, a journey stop, a live URL or a measured time.
10. **Every path.** Say which paths you checked; a rule that holds on one path only is weak.

## Part 6. Return format

One Markdown file:

1. **Narrative**, at most 600 words, under these headings: *Verdict*, *The spine* (the one progression, and what the others become), *Where deal flow is lost* (stop by stop), *MEDDPICC as a manager uses it*, *Said twice, said nowhere*, *The Frankenstein list*, *The smallest refactor*, *The pillar seam*, *Bets ranked*, *Kill a darling*, *Steelman against my top bet*, *What the other reviewer will miss*.
2. **Part 6B, a short list.** Grok: *Tests for the deal* (three lines). Claude: *Predicted felt failures* (three lines). In the cross-examination file only: *Rebuttals* (at most five, each one line on what is wrong or missing and one line on what to do instead) and *Build first* (one idea of the other reviewer's).
3. **Exactly one** fenced `json` block in the shape of the framework's section 8 (below), with these changes for this round:
   - `round` is `12`. `reviewer` is `"A"` (Grok) or `"C"` (Claude). IDs are `R12-A-001` or `R12-C-001`, numbered in order.
   - At most 25 findings, at least 3 bets, at least 8 on D4 or D6 (the deal and the journey), at least 4 on D3, at least 3 on D10, and at least 4 on a seam (rule 8).
   - Personas run P1 to P9 and dimensions D1 to D10.
   - `challenge_case` is one string, not an object.
   - The room's surface is `/room/[tier]/[mode]`; the huddle and the debrief are the room's first and last screens, so file them on that surface with `state` naming which.

A bet row looks like this (from Round 7; use the Round 12 ids). The values show the shape only; don't file this one.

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

The framework's own example in section 8 is from Round 6; use the Round 12 rules in Part 6 for ids and counts.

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
