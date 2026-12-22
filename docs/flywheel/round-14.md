# Round 14: real deal mechanics, real tension

Dec 14, 2026 · @Benney

## For Benney: how to run this round

This page is the task for both outside models. Paste the whole page; everything from Part 1 down is addressed to the reviewers. The way of working is in `docs/flywheel/README.md`. This round has **three reviewers**, split the way you asked: Gemini Tasks reads the product without the repo, Grok reads the repo, and Claude's read is sealed. Parts 1 to 3 and 5 to 7 are shared; Part 4 splits the lanes. A finding all three file independently (3 of 3) is built first; 2 of 3 licenses a bold build.

1. **Gemini Tasks (Reviewer A, no repo).** Paste this page and attach the screen pack in project files `flywheel-r14/screen-pack/` (at least `journey/`, the two journey logs and `INDEX.txt`). Kick off: *"You are Reviewer A. Execute this round as a CRO who has closed eight-figure enterprise AI deals. You cannot see the code: work from the screen pack and, if you can browse, the live site at https://dealmaster.tech from a fresh start. Return the Markdown in exactly the Part 6 format."* Save its answer as `docs/flywheel/round-14-gemini.md`.
2. **Grok (Reviewer B, with the repo).** Give it the repo (`main`) and the same screen pack. Kick off: *"You are Reviewer B. Execute docs/flywheel/round-14.md. Read the deal engine in the repo, return the output in exactly the Part 6 format, and save it as docs/flywheel/round-14-grok.md."*
3. **Claude (Reviewer C)** has written its read, sealed in project files `flywheel-r14-claude-sealed/`. Don't give it to either model.
4. **Cross-examination (optional, about five minutes).** Give each model the other's file with: *"This is the other reviewer's read. Return at most five rebuttals in the Part 6B format: what they got wrong, what they missed in your lane, and the one idea of theirs you would build first."* Save as `round-14-gemini-x.md` and `round-14-grok-x.md`.
5. Bring the files back to Claude for the intake, the convergence matrix, the synthesis and a build in waves.

## Part 1. Mission

Deal Master (https://dealmaster.tech) is a zero-typing simulator where enterprise sellers learn how AI really gets bought. One account runs across twelve meetings: a huddle before each, a scripted meeting with a buying committee of four or five people where every move is graded on what the buyer says back, a debrief, then back to the Deal page. Round 12 made it one deal (one board of eight MEDDPICC signals, a stage that moves on named exit criteria, twelve meetings on one timeline). Round 13 gave the two tabs one job each: Deal is the account, Skills is the market as short modules that feed the next meeting.

The owner's brief for this round, in his words: *"I really want to drill down on the actual deal mechanics and focus in on every single simulation to how we can level this up to get real deal mechanics and actual tension in the progression. Right now, it's very ambiguous and abstract. ... We're going in the right direction, but we just need to tighten this across the entire platform. ... Resist the urge to add glut to the UX. We should continue to maintain a rigorous visual hierarchy, 'must have' info and elite cognitive load management. This has to feel native, intuitive and not cluttered like we had before."*

He attached a prompt that names three failures. They are the agenda of this round:

1. **Ambiguous deal value and budgets.** Ballpark figures and vague ROI instead of hard enterprise economics: Year 1 ACV, 3-year TCV, the ramp, the pricing model (platform fee, usage or token tiers, implementation or forward-deployed services), discount guardrails, CapEx versus OpEx, where the money comes from, and who can sign how much.
2. **Unstructured pipeline progression.** Deals advance on conversational vibes instead of evidence. Stages need exit criteria tied to proof, a criterion stays unverified until a buyer or a document proves it, and the deal can **move backwards** when a new stakeholder brings a blocker (an unmapped security review, a CFO budget freeze).
3. **Flat orchestration.** Every buyer knows everything. In a real deal the champion, the economic buyer, the technical evaluator and procurement each hold a different slice of the numbers and the paper, and the seller learns the real budget by working all of them, through meetings, documents and messages between meetings.

**How this round reads his prompt (decided, don't reverse):** the product is a static, zero-typing app (G08, G09), so there are no live language-model agents, no chat box and no model that grades free text. Every "agent" in the prompt becomes **scripted, deterministic state**: a buyer persona is a seat that holds a slice of the deal's economics and reveals it only to the right move; the "deal desk evaluator" is the grader and the stage gate after each meeting; an "artifact" (a cost sheet, a redlined order form, an email from the champion) is something the seller reads and answers with a tap. Deal numbers are **simulated per account and labelled as simulated** (G10, G11); only market facts are cited. Design for the static app, not around it.

What he wants, and the standing bar:

- **Hard numbers, one model.** Every deal carries one economic model the whole product reads from: the room's lines, the Deal page, the debrief. No number appears that the model does not hold, and no number in the model goes unused.
- **Tension you can feel.** Something real is at risk in every meeting: a budget you have not found, a signer above your champion, a clause, a rival's price, a stage you can lose.
- **Evidence moves the deal, both ways.** Proof moves it forward; a blocker you did not surface moves it back.
- **North stars, every round: simplicity, clarity, brevity, intuitiveness.** Every finding says what it removes. A mechanic that needs a new panel must take one away. No dashboards of numbers: the seller sees the one figure that matters now.
- **Every path.** The fix lands on all 12 industries × every company seat (G17).

Wear one hat on top of your persona: **a CRO and former deal-desk lead who has closed eight-figure enterprise AI deals in regulated industries.** Benchmarks for that hat: how a real deal desk works (approval matrices, discount bands, ramp deals, commit versus on-demand), Force Management's MEDDPICC and Command of the Message, Winning by Design's bowtie, mutual action plans, Gong and Clari forecast inspection, and the procurement playbooks of Australian banks, telcos and governments.

## Part 2. Where the product is now

Measured on `main` after Round 13 (PRs 297 to 299, Dec 14). The screen pack's `journey/` follows the one primary action from the landing page through the first three meetings and the deal review into meeting 4, on Anthropic × Banking & FSI, at `1440x900` and `390x844`; `platform/` holds every learner screen.

**The deal's money, as a seller sees it:**

| Where | What it shows |
| --- | --- |
| The room's top line and the huddle's options | One ACV figure. On 10 accounts with their own authored story it is the account's stated value ("About A$1M a year"). On every other path it is **"Sim · $840k ACV"**, computed from a base per AI layer (compute $850k, models $620k, data $480k, harness $390k, vertical agents $320k) times a per-industry multiplier (banking 1.35, defence 1.4, law firms 0.9). |
| The room, live | An **ACV floor** from 50 to 100%: a weak move takes 4%, a trap 10%, a conceded pushback 15%, and unresolved "deal debt" from earlier meetings compresses it further. |
| The buyer's lines | Real numbers, as dialogue. The Foundation Models × Banking deal: "We run 6,000 credit memos a month today, growing about 15 percent a year"; "We can commit to 40 percent of that forecast in year one and run the rest on demand"; "Up to one million in token commitments, I sign. Above that, the Chief Credit Officer co-sponsors and the CFO has the final sign-off"; "We lost eleven mid-market loans last quarter ... about forty million in commitments". |
| The Deal page | No money at all. Stage (Pipeline, Best case, Commit, Closed won), the eight signals, the meetings. |
| The company | `curriculum/plays.json` says how each company charges (usage, seat, platform, outcome) and where it deploys (SaaS, cloud, VPC, on-prem). Nothing prices this deal from it. |

**What a CRO would notice first (facts, not findings; argue with them):**

- **The numbers live in the lines, not in the deal.** A buyer states volume, growth, a year-one commit, a signing limit and a cost of inaction, and nothing adds them up. The ACV shown is not computed from them, and nothing the seller learns changes it except mistakes.
- **No TCV, ramp, term, services, discount or budget line anywhere.** "Whose budget does this come from?" is asked as a probe, and the answer earns a signal, but the deal never records which budget, how much is in it, or who must sign above it.
- **The deal only moves forward.** A signal, once proven, stays proven. The stage moves on named exit criteria (Best case needs Metrics, Economic buyer, Decision criteria and Decision process; Commit needs all eight) and never drops. A late blocker shows as a red line in the meeting and a lower ACV floor, not as a stage lost.
- **Every buyer is scripted from one deal file.** Who says what is fixed per beat. No buyer holds information another does not; the seller never has to go to the CFO to learn what the champion cannot tell them.
- **Some non-chat moments already exist:** a redline beat on the paper process in the last stretch (choose the clause to hold), the team's backchannel during the meeting, a cut-in from someone new mid-meeting, and "Hold the line" pushbacks with a stated concession. None of them carries a document the seller reads, and nothing arrives between meetings.
- **The debrief and deal review** say which signals were proven in the buyer's words and the stage. They say nothing about the deal's size, terms or who signs.

**Shipped in Rounds 7 to 13, so don't file it:** the one deal board of eight signals; the stage on named exit criteria; meetings 1 to 12 on one timeline; the Deal page's one action and "Just now"; one huddle and the anchor sentence carried to the debrief; reading pace in the room; Skills as three shelves of modules (Competition, Regulation, Market) with Australian rules on every industry, and the wire from the next meeting to its module and back.

**Still closed:** typing or free text (G08), a server, live models or accounts (G09), timers or a clock on the player (G07), animation libraries (G01), uncited market claims (G11), named real executives as personas (G10), the spoken voice, a left rail, confetti and mascots. Never repeat a question (G14). One decision per screen (G12). Say it once (G13).

## Part 3. The questions for this round

Answer these in your narrative.

1. **The deal's economics.** What is the smallest economic model a deal must carry to feel real (ACV, TCV, term, ramp, pricing parts, services, discount band, budget source, stated versus real budget, signing limits, cost of inaction)? For each field: who in the committee holds it, which move reveals it, and where the seller sees it. Which fields would you leave out to keep it simple?
2. **The one number.** At any moment, what is the one figure a seller should see, on which screen? What replaces "Sim · $840k ACV" and the ACV floor?
3. **The stages.** Name the stages of a real enterprise AI deal (the prompt proposes Discovery, Technical validation or proof of value, Business case and economic buyer, Procurement and paper, Closed won or lost). For each: the exit criteria as evidence, which of the eight signals prove it, and what moves the deal back.
4. **Tension.** In each meeting, what is at risk and how does the seller know? Where does a blocker come from (a new seat, a document, a message), and what does it cost if missed?
5. **Who knows what.** For one account, map each seat to the slice of the numbers and the paper it holds, and the move that unlocks it. How does working the committee (multithreading) become the game rather than a label?
6. **Documents and messages.** Which non-chat moments belong in a real deal (a cost sheet to build the business case from, a redlined order form, an email from the champion between meetings, a procurement questionnaire)? For each: what the seller does with a tap, what it proves or costs, and where it sits so it adds no clutter.
7. **The deal desk.** After each meeting, what does the deal desk check, what can it block, and how does it say so in one line?
8. **The smallest version that proves it.** One mechanic, on every path, that makes the deal feel real in meeting 1.
9. **What leaves.** Which of today's mechanics (the ACV floor, deal debt, the redline beat, Hold the line, the backchannel, the forecast words) does the new model replace?

## Part 4. Your lane (split, not duplicated)

### Reviewer A: Gemini Tasks (the deal as a CRO feels it, no repo)

You can't see the code. You read the screen pack, play the live site if you can browse, and judge what only a CRO can: whether the deal feels like a real enterprise AI deal, where it is vague, where the tension is missing, and what a seller should see and not see.

| Run | What | Personas |
| --- | --- | --- |
| A1 | **Read the deal.** Follow `journey/` meetings 1 to 3 and the deal review. Keep your own deal sheet as a CRO would after each meeting: ACV, TCV, term, budget source, signer, stage, the next risk. Mark every number the product states, implies or leaves out, and where the product's view disagrees with yours. | P6, P3 |
| A2 | **Where the tension is missing.** For each meeting in the journey: what was at risk, did you feel it, and what would a real buyer have done to raise the stakes? | P8, P6 |
| A3 | **The economic model.** Design the deal's economics for Anthropic × Banking & FSI (Australia): every field from Part 3 Q1 with a simulated value, who holds it, the move that reveals it, and the one number the seller sees. Then the same skeleton for one more path of your choice in another industry, to show it generalises. | P9, P3 |
| A4 | **The stages.** The stage model with exit criteria as evidence, what moves a deal back, and how the seller learns it fell back. Check it against how Australian banks and governments really buy AI (procurement panels, model risk validation, CPS 230 vendor reviews), citing what you checked with dates. | P9, P6 |
| A5 | **Documents and messages.** Three non-chat moments for the A3 deal, each as screens (at most three, zero typing), what the seller decides, what it costs if wrong, and what it removes from the screen so nothing is added. | P8, P5 |
| A6 | **Clutter check.** Take your A3 to A5 and cut them to what fits today's screens without a new panel. Show what each screen says, in its words, at phone size. | P5, P2 |
| A7 | **Provocations.** Three bets that make every deal feel like a real one. At least one removes a mechanic. | P8, P9 |
| A0 | **Scorecard.** Score `/path`, the room, the huddle and the debrief on D3, D4, D6, D9 and D10. | all |

Name screenshots from the pack by file name in `evidence`. Also write **three tests for a real deal** (Part 6B): plain checks any build must pass when played, such as "after meeting 2 a seller can say who signs above the champion's limit".

### Reviewer B: Grok (the deal engine underneath, with the repo)

You read the repo: the curriculum, the room engine, the grader, the forecast and every past decision. Your job is the machinery: where the deal's numbers and stages live today, and the smallest deterministic model that makes them real on every path without a server or free text.

| Run | What | Personas |
| --- | --- | --- |
| B1 | **Audit.** Every place a deal value, budget, price, signer, term or stage is stated, computed or implied: the room's ACV label and floor, deal debt, Hold the line, forecast, the deal board, the debrief, buyer lines in the scenarios, seat deals and arcs, plays.json. Return the table `Current ambiguity` · `Why it fails enterprise realism` · `Required fix`. | P4, P3 |
| B2 | **The `deal_economics` model.** A schema (fields, types, which seat holds each, which signal or move reveals it), how every path gets its values without hand-writing 87 deals (from what the scenario lines already state, the layer, the industry and the company's pricing in plays.json), and how the buyer's lines, the room, the Deal page and the debrief read from it so no number is stated in two places. | P7, P3 |
| B3 | **The stage machine.** States, exit criteria as evidence over the eight signals and the economics, the transitions that move a deal back, and how it replaces today's forecast and ACV floor without breaking the evidence rule (a signal reaches full proof only from a buyer turn). | P7, P6 |
| B4 | **Asymmetric seats.** How each seat holds its slice and reveals it only to the right move, inside today's beat model (open, pin, interrupt, pushback), with no live model. Show one meeting's beats rewritten. | P8, P7 |
| B5 | **Documents, messages and the deal desk.** The data shape of an artifact (a cost sheet, a redline, a message between meetings), where it enters the flow, how it is graded with a tap, and the deal desk check that runs after each meeting. | P8, P4 |
| B6 | **Subtraction.** Which mechanics, components and copy the model replaces; what gets deleted. | P4, P5 |
| B7 | **Provocations.** At least two system-level ideas that remove more than they add. | P9, P8 |
| B0 | **Scorecard.** Same surfaces and dimensions as A0. | all |

Describe the screen in each finding's text; point at code in `code_ref`. Also write **three predictions** (Part 6B): the felt failures a CRO will still find after your model ships.

**Screen pack** (project files `flywheel-r14/screen-pack/`, built from `main` on Dec 14, after PR 299; read `INDEX.txt`):

- `journey/` meetings 1 to 3, the deal review and into meeting 4 on Anthropic × Banking & FSI, played by following the one primary action from the landing page, at `1440x900` and `390x844`, with `journey-1440.txt` and `journey-390.txt` naming every stop.
- `platform/` every learner screen at `390x844` and `1440x900`, full page, fresh player on the default layer.

## Part 5. Creative tension: the rules of this round

1. **You are one of three, sealed.** Agreement only counts when it is independent, so don't hedge toward what you think the others will say.
2. **Subtract first.** Every proposed change says what it removes: a panel, a number, a mechanic, a line. A finding that only adds needs a reason a CRO would accept in one line.
3. **Deal mechanics over pixels.** At least half your findings name a number, a stage, a signer, a budget, a blocker or a document in `current` or `proposed`. Type, colour and spacing are out of scope unless they hide one.
4. **Hard numbers, honestly labelled.** Every deal number you propose is simulated for that account and says so; every market fact is cited with a date. No placeholder figures.
5. **File at least three bets, at most five** (`kind: "bet"`, Part 6), with `thesis`, `synergy`, `trial` and `kill_metric`. A bet two reviewers file licenses a bold build. A bet may cross a guardrail as a challenge (`guardrail: "challenge:Gxx"` plus `challenge_case`).
6. **Kill a darling.** Name one mechanic, number or screen that should go and what removing it frees.
7. **Steelman against yourself** in at most 60 words, and **predict the blind spot** of each other reviewer in one line.
8. **Push the other lane.** Gemini writes three tests a real deal must pass; Grok writes three felt failures it predicts. In the cross-examination each answers the other.
9. **Read the seams.** At least four findings sit on a seam: between meetings, between the room and the Deal page, between a seat and the next seat, or between a document and a move. Name both sides in `state`.
10. **Evidence or it didn't happen.** Every finding cites a screen, a journey stop, a code path, a dated source or a measured count.
11. **Every path.** Say which paths you checked; a rule that holds on one path only is weak.

## Part 6. Return format

One Markdown file:

1. **Narrative**, at most 700 words, under these headings: *Verdict*, *The deal's economics*, *The one number*, *The stages*, *Tension*, *Who knows what*, *Documents and messages*, *The deal desk*, *What leaves*, *The smallest version*, *Bets ranked*, *Kill a darling*, *Steelman against my top bet*, *What the other reviewers will miss*.
2. **Part 6B, a short list.** Gemini: *Tests for a real deal* (three lines) and *The economic model* (a table: field, simulated value for the A3 deal, held by, revealed by, shown where). Grok: *Audit* (the B1 table) and *Predicted felt failures* (three lines). In the cross-examination files only: *Rebuttals* (at most five, each one line on what is wrong or missing and one line on what to do instead) and *Build first* (one idea of the other reviewer's).
3. **Exactly one** fenced `json` block in the shape of the framework's section 8 (below), with these changes for this round:
   - `round` is `14`. `reviewer` is `"A"` (Gemini) or `"B"` (Grok). IDs are `R14-A-001` or `R14-B-001`, numbered in order.
   - At most 25 findings, at least 3 bets, at least 10 on D4, D6 or D10 (the deal, the journey and what is at stake), at least 3 on D3, and at least 4 on a seam (rule 9).
   - Keep each `title` under 12 words and each `current` and `proposed` under 60 words.
   - Personas run P1 to P9 and dimensions D1 to D10.
   - `challenge_case` is one string, not an object.
   - The room's surface is `/room/[tier]/[mode]`; the huddle and the debrief are the room's first and last screens, so file them on that surface with `state` naming which.

A bet row looks like this (from Round 7; use the Round 14 ids). The values show the shape only; don't file this one.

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

The framework's own example in section 8 is from Round 6; use the Round 14 rules in Part 6 for ids and counts.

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
