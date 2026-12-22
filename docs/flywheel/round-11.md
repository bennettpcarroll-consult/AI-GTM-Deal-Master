# Round 11: a conversation, not a quiz

Dec 13, 2026 · @Benney

## For Benney: how to run this round

This page is the task for both outside models. Paste the whole page; everything from Part 1 down is addressed to them. The way of working is in `docs/flywheel/README.md`. Parts 1 to 3 and 5 to 7 are the shared foundation all three reviewers work from; Part 4 splits the lanes. Grok owns how the conversation feels when you play it, timed with a stopwatch, and the provocations; Antigravity owns the turn underneath (every beat, its timing and the data it already has), the debrief's structure and what carries from one screen to the next.

1. **Grok (Reviewer A).** Paste this page and attach the screen pack in project files `flywheel-r11/screen-pack/` (at least `benney/` and the two contact sheets in `film/`). Kick off: *"You are Reviewer A. Execute this round. Play the live site at https://dealmaster.tech from a fresh start, play at least two full meetings, return the Markdown in exactly the Part 6 format, with your screenshots attached."* Save its answer as `docs/flywheel/round-11-grok.md`.
2. **Antigravity (Reviewer B).** Give it repo access and the screen pack in project files `flywheel-r11/screen-pack/`. Kick off: *"You are Reviewer B. Execute docs/flywheel/round-11.md. Return the output in exactly the Part 6 format and save it as docs/flywheel/round-11-antigravity.md."*
3. **Cross-examination (optional, about five minutes).** Give each model the other's file with: *"This is the other reviewer's read. Return at most five rebuttals in the Part 6B format: what they got wrong, what they missed in your lane, and the one idea of theirs you would build first."* Save as `round-11-grok-x.md` and `round-11-antigravity-x.md`.
4. **Claude (Reviewer C)** has written its read, sealed in project files `flywheel-r11-claude-sealed/`. Don't give it to either model.
5. Bring the files back to Claude for the intake, the convergence matrix, the debate, the synthesis and a build in waves.

## Part 1. Mission

Deal Master (https://dealmaster.tech) is a zero-typing simulator where enterprise sellers learn how AI really gets bought. You sit in a scripted buyer meeting with a committee of four or five people, and every move you pick is graded on what the buyer says back. One account runs across four pillars of meetings: a huddle before each meeting, the meeting, a debrief, then back to the Deal page for the next one.

The owner's brief for this round, in his words: *"We're making really strong progress, and we're starting to get a flywheel in the quality and breadth of our improvements, but there's still a lot of work to go, and we need to consistently hone in on how we stitch this together seamlessly. Right now there's one big issue with the deal room itself. The interaction between the customers and their different stakeholder perspectives is strong, but the transition when you answer is really, really confusing, and it doesn't flow like a regular conversation. You click which answer you choose, it flashes on the screen for about one second, and then it swiftly moves to the next topic, and it really breaks the flow. I want to critically deconstruct this as all three models and brainstorm what a world-class, highly interactive dynamic between you and your customers would be. We also need the timing, cadence and flow to feel really natural, because right now it feels like some random quiz that swiftly moves on. There isn't a deep sense of interaction and connectivity between you and the situation, because the timing, flow and authenticity of that conversation is totally rigid. Put that as a P0. Then, as a second piece of work: the summary of the debrief is good at a high level, but the key points learned from that meeting are very highly dense text on the right-hand side, and it doesn't leave you with the high-level so what: this is the key win you had. Then when you go back to the path, you get a generic high-level overview: here's OpenAI in the deal, here's how many things you've achieved. It doesn't give the continuity of: you just finished that meeting, here's the next meeting. The font hierarchy is still really wrong: you've got the small header up the top, then some big text in the middle. Fine-tooth comb that again. Get to the core of what I'm asking, and make sure the quality, calibre and sophistication of the integration between the different experiences is one of the core themes that binds all of the separate analyses."*

What he wants, and the standing bar:

- **P0: a conversation, not a quiz.** When you answer, the room hears you, reacts and replies at the pace of people talking. Your line has weight. One topic hands to the next the way a meeting does. You feel the exchange, not a grade and a next question.
- **Natural timing, cadence and flow.** Every duration in a turn is earned by reading or by drama, never by a flat cap. Nothing flashes; nothing drags.
- **The debrief leaves you with the so what.** One key win (or the one thing lost), said plainly and first. The rest opens on demand.
- **The Deal page picks up where the meeting ended.** "You just finished that meeting; here's the next one," with who joins, what you carried and what it must leave with, not a generic overview.
- **A type hierarchy with one focal point.** On the debrief and the Deal page, the eye lands on the one thing that matters, then the next. No small header over big text over small text.
- **The binding theme: the seams.** Deal page to huddle to title card to room to debrief to Deal page is one experience. Every reviewer reads the seams, not just the screens.
- Standing bar: elite enterprise, gamified; brevity and craft; one decision per screen; zero typing.

## Part 2. Where the product is now

Read this so you don't file what already exists, and so your numbers are honest. Everything here was measured on `main` after Round 10 (Dec 13), frame by frame, in the screen pack's `film/` folder.

**One turn today, after you tap a move (1440, Anthropic × Banking & FSI, pillar 1 meeting 1):**

| Time after the tap | What is on screen |
| --- | --- |
| 0 to about 0.5s | Your line sits on the table in small sans under a "You" label. The speaker's seat shows three thinking dots. The options are gone; the dock shows "Skip". |
| about 0.5s | The buyer's reply replaces your line, in the large serif the buyer always speaks in. Your line is not on screen again. |
| about 1.3 to 1.8s | The dock shows a one-word verdict ("Strong.", "Opened.", "Flagged.", "Held.") and a Continue button. On a miss it also shows the floor delta ("−10% floor"), an "Elite move" chip and a one-line lesson. The posture word on the seat may change ("Open" to "Guarded"). |
| until you press Continue | The reply stays. Nothing else happens; the room waits on a button. |
| under 0.2s after Continue | A different seat lights up and asks a new question; the next three options are already live. The phase counter ticks ("Opening · 2 of 7"). The reply you earned is gone. |

The timings come from the reveal plan: reading time for a reply is 0.4s plus 30ms a word, capped at 1.2s (30ms a word is about 2,000 words a minute; people read about 250); the whole turn from tap to live options is capped at 3.5s and dwells shrink to fit; your own line has no reading time of its own. On a phone the same happens in a column: your line in a card, then the reply card replaces it.

**What the room already has, per move, that the turn could use:** the buyer's reply (sometimes two lines from two people), a setup line from the next speaker that already plays before some questions, the posture of the seat you answered, up to two listener cues on silent seats (one quiet line each), seats that go cold, the verdict copy and on a miss the failure mode and the elite move, Catch the line on curveballs (tap the risky sentence before you answer), a price pushback from pillar 2, the silence tell after 12s with no input, a backchannel pill, and the agenda phase (opening, value, next steps). Each pillar 1 meeting has about 5 to 7 beats.

**The debrief today** (Benney's `b4`, and `film/1440-20-debrief.png` for a miss): a headline with the percentage ("Next meeting earned. 100%"), the anchor answered in one sentence, a pulse box (deal stage, trust, signals), a move-by-move strip, "How you left the room" with one large plate per seat (all five read "Leaning in" on a clean run), and a right column: the Monday follow-up quoting each buyer line in full, buyer proof, skills built. The footer names who joins next ("Gemma joins the next meeting · Champion, Paper") beside Continue.

**The Deal page after a meeting** (Benney's `b5`, `film/1440-22-deal-after.png`): the deal card is unchanged in shape: a small industry line, our position in body text, the pulse row (Stage, Signals 4/22, Meeting 3 of 3), a small "Meeting 3 · Deal Inspector" label, the next anchor at title size, then "Last meeting:" repeating the debrief's sentence in small type, and Prep meeting 3. The right side keeps the veto holder and the rival ("OpenAI is in the deal"). Nothing says who moved, what you won in the buyer's words, or who joins next. Below: Competitive · Market · Regulation, then the pillar's steps.

**Shipped in Round 10, so don't file it:** one sans (Geist) in five roles plus the stat; the serif only for spoken words and the title card; no uppercase kickers; the Deal page's 12-column mission control with the pulse row; Competitive · Market · Regulation one toggle away; one cast from the Deal page to the room.

**Open this round** (Benney's brief reopens them; argue with evidence): the 3.5s cap on a turn and the reading-time numbers; one line on the table at a time (Round 8, "one beat one voice"); the one-word verdict after every move; Continue after every move; the debrief's layout; the deal card's type order.

**Still closed:** the spoken voice (turned off on Dec 13 as robotic; a return needs the challenge lane), typing or free text (G08), timers, countdowns or a clock on the player (G07), animation libraries (G01), the "X hears" paraphrase and the "You:" echo (retired in Round 8), the left rail, the Strategy Room, a rewind button, a gradient CTA.

## Part 3. The questions for this round

Answer these in your narrative.

1. **What is one exchange?** Write the turn as beats: your line, the room's reaction, the reply, any follow-up, the bridge to the next topic, your next options. For each beat: what shows, for how long, why that long (reading, drama, or a person's pause), and who moves it on (the room or the player).
2. **Where does the quiz come from?** Name the exact moments, by time after the tap, that make it feel like a quiz. Say which to remove, not just which to add.
3. **How does a topic hand off?** From one speaker to the next and from one phase to the next, the way a real meeting moves: who picks it up, and what they say first.
4. **What does a miss feel like in a conversation?** How the buyer shows it, whether you can recover in the same exchange, and where the lesson sits so it teaches without stopping the meeting cold.
5. **What is the so what?** The one sentence the debrief leads with, computed from what happened, and what the rest of the debrief becomes.
6. **What does the Deal page say after a meeting?** In the first two seconds: what just happened, who joins next, what the next meeting must leave with. What leaves the card to make room.
7. **Is the hierarchy right?** On the debrief and the Deal page, list every text element top to bottom with its size role and say where the eye lands first, second and third.
8. **Do the seams hold?** For each seam (Deal page to huddle, huddle to title card, title card to room, room to debrief, debrief to Deal page), what carries across, what is said twice, what is lost.

## Part 4. Your lane (split, not duplicated)

### Reviewer A: Grok (the felt conversation, and the provocations)

You can't see the code. You play the live site from a fresh start and you know how the best conversations in games and real meetings feel. Your job is what only a player can judge: the moment it stops feeling like people, the pace that feels right, and what a great dialogue game or a great sales call would never do.

| Run | What | Personas |
| --- | --- | --- |
| A1 | **The stopwatch meeting.** Play one full meeting from Walk in to the debrief. Record the screen if you can. For each of the first four turns, time the beats from your tap (your line visible, reply lands, verdict, next question) and mark every moment that felt like a quiz. | P2, P8 |
| A2 | **What good sounds like.** Name three dialogue systems or real-call references (for example a dialogue game, an interactive drama, a language app's role play, a recorded discovery call) and say what each would do differently in one turn: the pause before the reply, how long your words stay, how the next speaker comes in. | P8, P2 |
| A3 | **The miss.** Play a deliberately weak move and a trap. Does the room show it before the grade does? Could you recover? Where did the lesson land, and did it stop the meeting cold? | P3, P8 |
| A4 | **The debrief's so what.** Five-second test on the debrief after a strong meeting and after a weak one: what would you tell your manager you won? Count the words on the right-hand side. | P6, P4 |
| A5 | **The return trip.** Debrief to Deal page to the next huddle. At each seam, say what carried, what was said twice, what was lost. Score the Deal page on "you just finished; here's the next one" from 0 to 3. | P6, P5 |
| A6 | **Phone.** A1 and A5 at phone size. | P2, P6 |
| A7 | **Provocations.** Three bets, each from a product, game or real meeting you can name, that make the room feel like people. At least one removes something the room shows after every move today. | P8, P9 |
| A0 | **Scorecard.** Score the room (`/room/[tier]/[mode]`), the debrief (the room's last screen), `/path` and the huddle on D2, D3, D6, D9 and D10. | all |

Attach your screenshots named `A-<run>-<n>.png` and cite them in `evidence`. Also write **three tests for the conversation** (Part 6B): plain checks any redesign must pass when played, such as "read the reply aloud at a normal pace and finish before anything else moves".

### Reviewer B: Antigravity (the turn underneath, and the thread)

You can read the code and the screen pack. Your job is the machinery: an honest inventory of the turn, the grammar it should become, the debrief's structure, and the contract for what carries from one screen to the next.

| Run | What | Personas |
| --- | --- | --- |
| B1 | **Turn inventory.** For a strong move, a miss, a curveball (Catch the line) and the meeting's last move: every beat, its planned start and length, what renders, and how many words the player must read before the next options are live. Use the film frames to confirm. List the data each turn already carries that never reaches the screen. | P2, P4 |
| B2 | **Turn grammar.** Propose one exchange grammar: the beats, a timing rule grounded in reading speed and a person's pause (give the numbers), and who advances each beat. Give a timing table for a short reply, a long reply, a two-speaker reply, a miss and the last beat. Say what it retires. | P2, P8 |
| B3 | **The handoff.** How the next speaker and the next phase arrive today. Propose a bridge built from data that already exists on every path (setup lines, the agenda phase, listener cues, posture, the seat that goes cold), and count where authored copy is missing. | P8, P4 |
| B4 | **Debrief structure.** Inventory every element, its role and its word count. Propose the one-sentence so what, computed from data the debrief already has (the anchor answer, signals proven, the seat that moved most, the best buyer quote), and what folds into a disclosure. | P4, P3 |
| B5 | **The continuity contract.** List what the debrief knows that the Deal page and the next huddle don't show. Propose one record that carries across the seam, and spec the Deal page's after-meeting state top to bottom. | P5, P4 |
| B6 | **Hierarchy audit.** On the debrief and the Deal page, at 1440 and 390, every text element in order with its size role and weight. Propose the order with one focal point per screen, and map what moves. | P7, P4 |
| B7 | **Provocations.** At least two system-level ideas that remove more than they add. | P9, P8 |
| B0 | **Scorecard.** Score the room, the debrief, `/path` and the huddle on D2, D3, D6, D9 and D10. | all |

Describe the screen in each finding's text. You may point at code only in the optional `code_ref` field: rows that name code in the title, current or proposed text are void on intake. Also write **three predictions** (Part 6B): the felt failures a player will still find after your grammar ships.

**Screen pack** (project files `flywheel-r11/screen-pack/`, built from `main` on Dec 13, after Round 10; read `INDEX.txt`):

- `benney/` the owner's five screenshots (Anthropic × Banking & FSI, desktop, pillar 1 meeting 2): Catch the line, the move after it, the reply with Continue, the debrief after a clean run, and the Deal page he landed on.
- `film/` one meeting played frame by frame at `1440x900` and `390x844` on Anthropic × Banking & FSI: frames at fixed times after each tap and after each Continue for the first four turns, the walk-in, the debrief after a weak run and the Deal page after it. Two contact sheets show a strong turn and a miss at a glance.
- `platform/` every learner surface at `390x844` and `1440x900`, full page, on the default layer, after Round 10.

## Part 5. Creative tension: the rules of this round

1. **You are one of three, sealed.** Agreement only counts when it is independent, so don't hedge toward what you think the others will say.
2. **Subtract first.** Every proposed change says what it removes: a beat, a word, a button, a panel. A finding that only adds needs a reason the owner would accept in one line.
3. **File at least three bets, at most five** (`kind: "bet"`, Part 6), with `thesis`, `synergy`, `trial` and `kill_metric`. Two or three models filing the same bet licenses a bold build. A bet may cross a guardrail as a challenge (`guardrail: "challenge:Gxx"` plus `challenge_case`).
4. **Kill a darling.** Name one thing the room or the debrief shows that should go and what removing it frees.
5. **Steelman against yourself** in at most 60 words, and **predict the blind spot** of the other two, one line each.
6. **Push the other lane.** Grok writes three tests the conversation must pass; Antigravity writes three felt failures it predicts. In the cross-examination each answers the other.
7. **Read the seams.** At least four findings sit on a seam between two experiences; name both in `state` (for example "debrief to Deal page").
8. **Evidence or it didn't happen.** Every finding cites a screen, a film frame, a live URL or a measured time.
9. **Every path.** Say which paths you checked; a rule that holds on one path only is weak.

## Part 6. Return format

One Markdown file:

1. **Narrative**, at most 500 words, under these headings: *Verdict*, *One exchange* (the turn as beats, with timings), *Where the quiz comes from*, *The handoff*, *The miss*, *The so what*, *The return trip*, *Bets ranked*, *Kill a darling*, *Steelman against my top bet*, *What the other two will miss*.
2. **Part 6B, a short list.** Grok: *Tests for the conversation* (three lines). Antigravity: *Predicted felt failures* (three lines). In the cross-examination files only: *Rebuttals* (at most five, each one line on what is wrong or missing and one line on what to do instead) and *Build first* (one idea of the other reviewer's).
3. **Exactly one** fenced `json` block in the shape of the framework's section 8 (below), with these changes for this round:
   - `round` is `11`. `reviewer` is `"A"` (Grok) or `"B"` (Antigravity). IDs are `R11-A-001` or `R11-B-001`, numbered in order.
   - At most 25 findings, at least 3 bets, at least 8 on D2 or D10 (the conversation), at least 3 on D3, at least 3 on D6, and at least 4 on a seam (rule 7).
   - Personas run P1 to P9 and dimensions D1 to D10.
   - `challenge_case` is one string, not an object.
   - The room's surface is `/room/[tier]/[mode]`; the debrief is the room's last screen, so file it on that surface with `state` naming the debrief.

A bet row looks like this (from Round 7; use the Round 11 ids). The values show the shape only; don't file this one.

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

The framework's own example in section 8 is from Round 6; use the Round 11 rules in Part 6 for ids and counts.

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
