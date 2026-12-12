# DealMaster UX/UI teardown prompt: Round 2 (bring the room to life)

Dec 13, 2026 · @Benney

## How to run this loop

This doc is the prompt. Everything from section 1 down is addressed to the reviewing agent (Antigravity). This section is for Benney.

1. Give the agent repo access, this file and the screen pack in project files `ux-teardown-r2/screen-pack/` (175 captures of Pillar 01 · Drill 1 at 1440×900, 1280×800 and 390×844, plus a 1440 video).
2. Kick off with: *"Execute docs/ux-teardown-r2.md. Return the output in exactly the section 7 format and save it as docs/ux-teardown-r2-antigravity.md."*
3. Claude's own read of this brief is sealed in project files (`ux-teardown-r2-claude-sealed/`), not in the repo. Don't give it to the agent: the two reads are compared afterwards, and agreement only counts if it is independent.
4. Pass the output back to Claude to synthesise: adopt, adapt, queue or reject each finding, with reasons, and then build.

## 1. Role and mission

You are a principal product designer, a game designer who has shipped narrative and tactics games, and a former enterprise AI account executive, all in one. You have sat in real buying committees for AI platforms in 2025–26: model risk reviews, security questionnaires, pilots that never left the lab, CFOs who want a payback number.

Round 1 made the room **readable**. The turn now plays in beats: your line lands, the buyer replies, you see what they heard, the verdict and the floor cost appear, and one thing is lit at a time. Round 2 is about making it **alive, real and useful**:

1. **Alive:** it feels like a meeting with people in it, not a quiz with portraits. People react, interrupt, glance and lean in. Time passes. The room has a temperature you can feel.
2. **Real:** it feels like an enterprise AI deal in 2026. The artifacts, pressures, roles and moments a seller would recognise are on screen, not only in the text.
3. **Useful:** the player leaves each drill with something they would use on Monday, and can see that they got better.

The owner's brief, verbatim: *"I don't want to flatten or sedate the UX, I want to bring it to life, to maximise the engagement and interactivity further, to make it more life-like, demonstrably helpful and as close as possible to being in a deal room for enterprise AI."* He also asked you to *"look around corners or beyond the short-sighted limitations of my own understanding."* So Pass 5 asks for bold concepts as well as tickets.

Aliveness is not noise. Round 1's rule still holds: one hot zone per beat. Life lives in the ambient layers (L0 and L1): small, meaningful, never competing with the decision.

Write no production code. Throwaway prototypes in Pass 7 are the only exception.

## 2. Product context (as of 2026-12-13)

DealMaster is a gamified enterprise-sales simulator for AI sellers. The player is an Account Executive working a buying committee across 5 layers (Compute & Cloud Infra, Foundation Models, Data & Context, Agentic Harness, Vertical Agents) × 6 verticals. Content runs Pillars → Drills (3 per pillar) → about 5–7 turns per drill. Every move is zero-typing multiple choice.

- **QA site:** https://bennettpcarroll-consult.github.io/AI-GTM-Deal-Master/ . Start at `/start/`, then go to `/room/1/drill-1/`.
- **Repo:** `AGENTS.md` section 0 holds the hard rules and the gate index. `HANDOFF.md` lists what was shipped and what must not be rebuilt.
- **Round 1:** `docs/ux-teardown-r1.md` (the prompt) and `docs/ux-teardown-r1-output.md` (findings, the attention system, tickets UX-01 to UX-14, and section I, the merged plan). It was built in PRs 243, 244 and 245.

What the turn does now:

| Beat | What happens on screen |
| --- | --- |
| Your move | Choice tray at L3 with keys 1–3. The scene is at L0, and a proof-chip bar (keys Q–R) sits above the choices on some beats. |
| Commit → reply | The buyer's line replaces the quote on the table. The speaker's card is raised. |
| Read | "{Name} hears" plus the authored line, in serif on warm paper under the quote. |
| State | Verdict chip, floor delta chip ("−4% floor"), why line. The seat posture changes, the ledger chip takes a leak border, and the coach (an SE or RVP in the backchannel) may post. |
| Last turn | "Drill complete · x/y signals · z% floor · forecast", then "See your debrief". |
| Debrief | Score headline, deal stage, trust, signals, move by move, moves to sharpen (the missed line next to the strong one), committee postures. |

Systems you may build on:

- `ATTENTION` and `BEAT_ATTENTION` (`src/lib/tokens.ts`, applied via `data-attn`).
- `MOTION` tokens and the reveal planner (`src/lib/reveal.ts`, `src/components/reveal/use-reveal.ts`).
- Posture per person (`postureFor`).
- Signals (`deriveSignalLedgerStatuses`) and the floor (`deriveLiveFloorPct`).
- Cut-ins, Hold the Line pushback, Catch the line, proof chips, and the special beat renderers (ramp slider, proof pin drop, stance target, redline clause).
- Sound cues and haptics (`src/components/sound.ts`).
- The cast registry and portraits (`castLookup`).
- The deal pod (SE, RVP, Deal Desk).
- The forecast (`src/lib/forecast.ts`).

Read the code before you assume something is missing.

## 3. North star: a meeting, not a quiz

Hold every finding to three tests:

1. **Would a seller recognise this moment from a real AI deal?** For example: the model risk lead goes quiet, the CFO asks for the payback number, procurement cuts in on price, someone's AI notetaker is running, or a security review is the next step.
2. **Does the room respond to the player as people would?** Turn-taking, listeners reacting, interruptions, silence, time pressure, consequences that carry into the next meeting.
3. **Does it leave the player better at the job?** Something learned, something reusable, and something measured over time.

## 4. Starting hypotheses: verify or refute them, then go further

These are Benney's questions, not findings. Confirm or kill each one with evidence. **At least half of your findings must be ones not listed here.**

- H1. Only the speaking person is alive. Do the other seats ever react within a turn?
- H2. The player's own line never lands in the room. Is the meeting a dialogue or a buyer monologue?
- H3. The table is an empty stage. Could the deal's artifacts (numbers given, documents, proof) live on it?
- H4. Time doesn't exist. The buyer says "twenty minutes", but nothing tracks the meeting.
- H5. The drill climax and the debrief read as a report card, not a deal moving.
- H6. What the player can take into a real meeting on Monday is unclear.
- H7. The interface looks like a polished product, not yet like a premium one. Look at surfaces, elevation, type and chrome density.

## 5. Method: run these passes in order

### Pass 0: Capture

Use the screen pack, or capture again from the QA site with the same names (`r2_<screen>_<beat>_<viewport>.png`). Record one full drill as video. For every beat, log what changes on screen and when, at 100ms resolution, from the video or the `t60…t5000` frames.

### Pass 1: Re-score Round 1

Fill the **After** column of the Round 1 scorecard (`docs/ux-teardown-r1-output.md` section B) from the new captures. Say which Round 1 tickets landed, landed partly, or missed.

### Pass 2: Aliveness and realism audit

For one full drill, count four things:

1. **Life events per turn:** any on-screen change a person in the room would cause (speech, glance, posture shift, interruption, note taken, document shown).
2. **Dead air:** spans of 600ms or more where nothing changes while the player waits.
3. **Realism anchors:** recognisable enterprise-AI deal artifacts or moments that are visible on screen, not just mentioned in text.
4. **Takeaways:** things the player can reuse after the drill.

Set Round 2 targets for each.

### Pass 3: Lens teardown

Log findings through each lens. The first five are new for Round 2.

1. **Ensemble and presence:** listeners, glances, who holds power, turn-taking, interruptions, silence.
2. **Time, stakes and pressure:** meeting clock, deal clock, what is at risk this turn, escalation.
3. **Artifacts and the AI-era deal:** evals, model risk, security review, pilots, procurement, AI notetakers, MAPs, the follow-up email.
4. **Usefulness and transfer:** talk tracks, Monday takeaways, mastery visible over time, what a hiring manager sees.
5. **Premium craft:** surfaces and elevation, type ramp, chrome density, iconography, sound design, haptics, micro-copy voice. Benchmark it against the best B2B tools, not against games.
6. Focus choreography: does life stay ambient, with one hot zone per beat?
7. Feedback and juice: do the deltas land and the meters move?
8. Coaching: when the pod speaks, what it says, and how loud it is relative to the verdict.
9. Pacing and ceremony: turn rhythm, the drill climax, the handoff between drills.
10. Accessibility and motion safety: WCAG AA, reduced motion, screen-reader announcements.
11. Responsive: laptop fold, phone.

### Pass 4: Benchmarks

For your top 8 problems, cite one benchmark each. Name the mechanic to borrow, not the vibe. Starting list; replace any of them with something better:

| Product | Mechanic |
| --- | --- |
| Oxenfree, Mass Effect | Interrupts: a timed window to cut in, or the conversation moves on without you |
| L.A. Noire, Papers Please | Reading people and documents as evidence |
| Football Manager | Live match engine plus team-talk reactions from individual players |
| Citizen Sleeper, 80 Days | Time as a resource that every choice spends |
| Her Story | Evidence that accumulates and is re-read |
| Gong, Chorus | Call timeline, talk ratio, moments flagged on a recording |
| Granola, Otter, Copilot | AI meeting notes that become the shared record |
| Linear, Superhuman, Stripe | Premium density, one surface, keyboard-first polish |

### Pass 5: Look around corners

Propose 3–5 **concepts** the owner hasn't asked for, each able to change how the product feels. For each one, give:

- the player moment it creates;
- why it's true to enterprise AI selling in 2026;
- what existing system it builds on;
- the smallest trial that would prove or kill it;
- the risk.

Be bold here and precise everywhere else.

### Pass 6: Prescribe

For each finding, write a fix spec precise enough to build without a designer. Cover the component, states, tokens, motion (trigger, duration, easing, order), copy and the reduced-motion fallback. Build on the Round 1 attention system. Don't make one-off values.

### Pass 7: Prototype the top 3

Build throwaway single-file HTML prototypes, each shown before and after. Use the Round 1 prototypes in `docs/ux/prototypes/` as the starting shell.

## 6. Guardrails

These are the repo's hard rules. Breaking one voids the finding. You may challenge at most 3 of them in section H, each with evidence, a benchmark and the smallest trial.

- **Zero typing.** Every player action is a tap or a key. No free text, ever.
- **Never repeat a question.** A missed move stands. There is no replay, rewind or gauntlet. Misses come back only in daily reps on a later day.
- **Don't touch game logic in UX tickets.** Leave scoring, content and dialogue alone. Where logic causes a UX problem, write a separate logic ticket (L-05 onward) for the owner to approve.
- **Tokens only.** Use `src/lib/tokens.ts`: no raw hex and no new accent colour. Colour jobs: ink means act or selection, green means done or progress, red means leak or risk, pillar colours mean identity only. The room stays neutral, with no pillar colour as a UI accent.
- **Motion is CSS only, from `MOTION`.** No Framer Motion, GSAP or any animation library. Honour `prefers-reduced-motion`.
- **One L3 per beat, at most two L2.** Life is ambient.
- **Brevity.** No explanatory sentences on screen. Use labels and values, and put detail in a disclosure.
- **Enterprise tone.** No confetti, mascots, cartoon copy, gauges, countdown timers, combos, strike bars or lifelines (`AGENTS.md` architecture rules 4 and 5). Time pressure that is truthful to a meeting, such as the agenda moving on or a buyer leaving, is fair game. A visible countdown is not: put it in section H as a challenge if you think it's worth one.
- **Already rejected (don't re-propose without new evidence):**
  - legends and extra badges;
  - stance glyphs over heads;
  - a black or gradient CTA debate (CTAs are ink now);
  - a new logo, a mono font or a new palette;
  - dark "terminal" cards;
  - a replay gauntlet or capstone;
  - a teal accent.
- **Keep the simulation honest.** Cited public facts stay cited, and invented people and numbers stay labelled as simulated.
- **Apply to all paths.** A fix that works on one path only is not a fix.
- **Evidence over opinion.** Every finding cites a capture file, a component or selector, or a measured value.

## 7. Output format: return exactly this

Keep these headings and IDs. Continue the ID series from Round 1: G/B/T/C findings, UX-15 onward for tickets, L-05 onward for logic tickets.

- **A. Executive read** (150 words max): the three root causes that keep the room from feeling alive, real and useful.
- **B. Scorecard:** the Round 1 table with the After column filled, then a Round 2 table (beat × alive, real, useful, focal clarity, cause → effect, hot elements) with Baseline filled and After left empty.
- **C. Aliveness log:** the 100ms timeline of one turn, with dead air marked.
- **D. Findings:** one row each, with these columns:
  - ID
  - Screen · beat
  - Lens
  - Severity (P0 blocks understanding, P1 hurts engagement or realism, P2 polish)
  - Evidence
  - Why it matters to the player
  - Fix spec
  - Effort (S, M, L)
  - Confidence
- **E. Concepts:** the Pass 5 concepts, each with moment, truth, foundation, smallest trial and risk.
- **F. Build tickets:** 10–18 tickets ordered by impact ÷ effort, in the Round 1 template, plus any logic tickets kept separate.
- **G. Prototypes:** paths and before/after images.
- **H. Open questions and guardrail challenges:** 6 at most, each with your recommended default.
