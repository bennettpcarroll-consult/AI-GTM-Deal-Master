# Round 9: one thread through the deal

Dec 13, 2026 · @Benney

## For Benney: how to run this round

This page is the task for both outside models. Paste the whole page; everything from Part 1 down is addressed to them. The way of working is in `docs/flywheel/README.md`. Parts 1 to 3 and 5 to 7 are the shared foundation all three reviewers work from; Part 4 splits the lanes. Grok owns the journey as a player feels it and the provocations; Antigravity owns the information architecture and the system that keeps it.

1. **Grok (Reviewer A).** Paste this page and attach the four screenshots in project files `flywheel-r9/screen-pack/benney/`. Kick off: *"You are Reviewer A. Execute this round. Play the live site at https://dealmaster.tech from a fresh start, return the Markdown in exactly the Part 6 format, with your screenshots attached."* Save its answer as `docs/flywheel/round-9-grok.md`.
2. **Antigravity (Reviewer B).** Give it repo access and the screen pack in project files `flywheel-r9/screen-pack/`. Kick off: *"You are Reviewer B. Execute docs/flywheel/round-9.md. Return the output in exactly the Part 6 format and save it as docs/flywheel/round-9-antigravity.md."*
3. **Claude (Reviewer C)** has written its read, sealed in project files `flywheel-r9-claude-sealed/`. Don't give it to either model, and don't show either model the other's read.
4. Bring both files back to Claude for the intake, the convergence matrix, a provocations debate, the synthesis and a prioritised build.

## Part 1. Mission

Deal Master (https://dealmaster.tech) is a zero-typing simulator where enterprise sellers learn how AI really gets bought. You sit in a scripted buyer meeting and every move you pick is graded on what the buyer says back. One account runs across four pillars of meetings.

The owner's brief for this round, in his words: *"The deal room experience is feeling stronger, but there's quite a disconnectedness between the path, the brief, and the pre-room deal. The brief and the competitive dynamic is buried, so you really have to toggle between multiple tabs to get the gist and the focus of what you're actually trying to achieve. It's sometimes unclear what the short-term priority and the approach to the customer is. It's not immediately clear what the key position is, what the next step involves, and how you're trying to connect the two. There should be one singular thread and logical thought progression through the entire platform. We don't need the option to add other industries. The check marks on the left-hand side are duplicative. Work from first principles, as an elite UX/UI designer with a very clear user journey anchored on the new deal room mechanics."*

What he wants, and the standing bar:

- **One thread.** From opening the app to the next meeting's first move, the player always knows three things without switching tabs: **the position** (how we win this account), **the priority** (what the next meeting must leave with) and **the next step** (one action).
- **Connect the position to the tactic.** The account story, the veto holder and the rival in play should flow into the meeting's anchor and the huddle, not sit in a separate tab.
- **Anchored on the deal room mechanics** shipped in Round 8 (Part 2): the huddle, the anchor sentence, the one-line room header, the debrief that answers the anchor.
- **Already decided:** remove "Add an industry" from the path; the left-hand rail of check marks and pillar list duplicates the path.
- Standing bar: elite enterprise, gamified; brevity and craft; one decision per screen; ship a complete beta to testers first.

## Part 2. Where the product is now

Read this so you don't file what already exists.

**The hubs.** A top nav with four tabs: **Path · Brief · Skills · Settings**, plus a path switcher (company × industry). On desktop the path page has three columns: a left rail (Run telemetry: pipeline, streak, pressure; Deal arc: the four pillars with locks), the pillar's steps in the middle (a market briefing, three meetings, a recap; the current step is lit with "Up next"), and on the right a Brief card (industry, the veto holder, the rival "in the deal") and "Add an industry". The **Brief** tab has three sections: **Account** (the situation, who can stop it and why, the main rival, the people in the first meeting with what they are measured on, call notes from past meetings), **Pitch** (your narrative, where you win and where you are exposed, cited customer proof) and **Rivals** (one card per rival: what they will hit you on, your pivot, their gap, the question to ask). **Skills** lists skill mastery and a daily reps row.

**One meeting, as shipped in Round 8 (Dec 13):**
- **The huddle.** This is the one stop before every meeting, lit like the room. Your RVP says what the meeting is for, or what the last one left open. Your SE asks one question: how we open in meeting 1, or which asset to bring after that. You pick once and walk in.
- **The anchor.** One sentence built from the meeting's target signals, for example *"Leave with a number they will be measured on and the name of who signs."* The huddle says it, the title card says it, and it is the room's whole top line next to its signal dots.
- **The room.** One line on the table at a time. No paraphrase layer. A miss turns only the person it answered.
- **The debrief.** Its first line answers the anchor ("You left with... Still missing..."), with one main action and one quiet one.

**Retired on purpose, don't bring back:** the separate Strategy Room and briefing screens, the pod alignment gauge, the "X hears" paraphrase, the spoken voice, a term-sheet slider, a stance picker, a rewind button, timed windows.

## Part 3. The questions for this round

Answer these in your narrative.

1. **What is the thread?** Write the one sentence a player should be able to say at every screen ("I'm here to..., next I...") and the order of screens that keeps it true.
2. **Where does the position live?** The account story, the veto and the rival's angle: where should each appear, and where should it stop appearing?
3. **What says the same thing twice?** List every pair of surfaces across Path, Brief, Skills, the huddle and the debrief that restate each other.
4. **How many places?** How many tabs, screens or panels does the journey need? What merges, what becomes one tap away, what goes?
5. **Provoke us.** At least one idea should remove a whole tab or screen.

## Part 4. Your lane (split, not duplicated)

### Reviewer A: Grok (the journey as a player feels it, and the provocations)

You can't see the code. You can play the live site from a fresh start, and you know how great products guide people. Your job is what only a player can feel: where you lose the thread, what you had to look up, and what you remember.

| Run | What | Personas |
| --- | --- | --- |
| A1 | **Cold start to meeting 2.** From https://dealmaster.tech, start a path, play to the second meeting's first move. Count every tab switch and every time you went looking for something. At each screen, write the one sentence you'd say about why you're there. | P2, P6 |
| A2 | **The priority test.** At three moments (the path after setup, the huddle before meeting 1, the path after meeting 1) answer without scrolling or switching: what is our position, what must the next meeting leave with, and what do I do next? Score each 0 to 3. | P6, P8 |
| A3 | **The rival test.** Before meeting 1, could you say who the rival is and how you beat them without opening Brief? After the meeting, did the room ever use it? | P7, P8 |
| A4 | **Phone.** The same priority test at phone size. | P2, P6 |
| A5 | **Provocations.** Three ideas, each from a product or game you can name, that turn the hubs into one thread. At least one removes a whole tab or screen. File them as bets. | P8, P9 |
| A0 | **Overlap.** Score `/path`, `/brief`, `/brief/rivals` and the huddle (`/room/[tier]/[mode]#brief`) on D2, D3, D6, D9 and D10. | all |

Attach your screenshots named `A-<run>-<n>.png` and cite them in `evidence`.

### Reviewer B: Antigravity (the information architecture and the system)

You can read the code and the screen pack. Your job is the structure under the journey: every surface that states the position, the priority or the next step, the one architecture it should have, and the rules that keep it true on every path.

| Run | What | Personas |
| --- | --- | --- |
| B1 | **Statement inventory.** For Path, Brief (Account, Pitch, Rivals), Skills, the huddle, the room's top line and the debrief, list every element that states the position, the priority, the next step, the veto or the rival, and what it says. Mark every pair that says the same thing and every gap where a statement never reaches the next screen. | P4, P2 |
| B2 | **One architecture.** Propose the nav and the order of screens from opening the app to the next meeting, with fewer places. Say what each current route becomes (kept, merged, one tap away, removed) and which existing source feeds each line (the deal brief, the path, the anchor, the meeting memory, the pod). | P4, P7 |
| B3 | **Position to tactic.** Show how the account story, the veto's reason and the rival's pivot could reach the huddle and the anchor from data that already exists per path, on every layer and company path. | P3, P8 |
| B4 | **The first five minutes.** Map setup, the first path step (the market briefing) and the first huddle: screens, words, decisions. Propose the shortest first five minutes that still teaches the position. | P2, P9 |
| B5 | **Provocations.** At least two system-level ideas that remove more than they add. File them as bets. | P9, P8 |
| B0 | **Overlap.** Score `/path`, `/brief`, `/brief/rivals` and the huddle on D2, D3, D6, D9 and D10. | all |

Describe the screen in each finding's text. You may point at code only in the optional `code_ref` field: rows that name code in the title, current or proposed text are void on intake.

**Screen pack** (project files `flywheel-r9/screen-pack/`, built from `main` on Dec 13, voice off; read `INDEX.txt`):

- `benney/` the owner's four screenshots from live play (Mistral × Insurance): the path, Brief › Account, Brief › Rivals, the huddle.
- `journey/` one player on OpenAI × Banking & FSI at `1440x900` and `390x844`: setup, Path, Brief (Account, Pitch, Rivals) and Skills fresh and after meeting 1, the first path step, and meetings 1 and 2 from huddle to debrief.

## Part 5. Creative tension: the rules of this round

1. **You are one of three, sealed.** Agreement only counts when it is independent, so don't hedge toward what you think the others will say.
2. **Subtract first.** Every proposed change says what it removes. A finding that only adds a surface needs a reason the owner would accept in one line.
3. **File at least three bets, at most five** (`kind: "bet"`, Part 6), with `thesis`, `synergy`, `trial` and `kill_metric`. Two or three models filing the same bet licenses a bold build. A bet may cross a guardrail as a challenge (`guardrail: "challenge:Gxx"` plus `challenge_case`).
4. **Kill a darling.** Name one thing on screen that should go and what removing it frees.
5. **Steelman against yourself** in at most 60 words, and **predict the blind spot** of the other two, one line each.
6. **Evidence or it didn't happen.** Every finding cites a screen, a live URL or a measured metric.
7. **Every path.** Say which paths you checked; a rule that holds on one path only is weak.

## Part 6. Return format

One Markdown file:

1. **Narrative**, at most 500 words, under these headings: *Verdict*, *The one-thread thesis* (the rule that would fix the most), *Where the position lives*, *The journey* (the screens in order, at most eight lines), *Bets ranked*, *Kill a darling*, *Steelman against my top bet*, *What the other two will miss*.
2. **Exactly one** fenced `json` block in the shape of the framework's section 8 (below), with these changes for this round:
   - `round` is `9`. `reviewer` is `"A"` (Grok) or `"B"` (Antigravity). IDs are `R9-A-001` or `R9-B-001`, numbered in order.
   - At most 25 findings, at least 3 bets, at least 6 on D2 or D3 (one thread and saying it once), at least 3 on D6 or D10.
   - Personas run P1 to P9 and dimensions D1 to D10.

A bet row looks like this (from Round 7; use the Round 9 ids). The values show the shape only; don't file this one.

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

The framework's own example in section 8 is from Round 6; use the Round 8 rules in Part 6 for ids and counts.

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
