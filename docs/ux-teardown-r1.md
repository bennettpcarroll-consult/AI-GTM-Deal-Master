# DealMaster UX/UI teardown prompt — Round 1

Dec 12, 2026 · @Benney

## How to run this loop

This doc is the prompt. Everything from section 1 down is addressed to the coding agent. This section is for you.

1. Export the doc as Markdown and commit it to the repo as `docs/ux-teardown-r1.md`. Or paste sections 1–7 straight into Devin, Windsurf or Claude Code.
2. Save the three screenshots next to it as `docs/ux/r1_brief.png`, `docs/ux/r1_turn1.png` and `docs/ux/r1_turn5.png`. Give the agent repo access and the QA site.
3. Kick off with: *"Execute docs/ux-teardown-r1.md. Return the output in exactly the section 7 format and save it as docs/ux-teardown-r1-output.md."*
4. Paste the output back into this chat. I'll cut it to a sprint of 5–8 tickets and pressure-test the specs.
5. Run the section 8 prompt to build. Recapture the same states, then re-run only Pass 2 (scoring) to measure the change. Repeat for Round 2.

## 1. Role and mission

You are a principal product designer and design engineer in one. You've shipped narrative and tactics games and premium B2B SaaS. You think in attention, timing and consequence, not in screens.

**Mission:** tear down DealMaster's drill flow (Brief → Boardroom turn → Consequence → Debrief). Return a build-ready spec so the player always knows three things:

1. **Where to look:** one obvious focal point at every moment.
2. **What just happened:** every state change is visible, animated and near the player's eye.
3. **What to do next:** the next move is lit, labelled and one keystroke away.

The owner's brief, verbatim in spirit: *"5x the interactivity, the visual hierarchy, the engagement. It feels flat, like a board game you don't understand and don't know what the next move is. The section you're focusing on needs to hover, pulse or differentiate visually."* Pass 2 turns "5x" into numbers.

In this pass, write no production code. Throwaway prototypes in Pass 6 are the only exception. Your output is evidence, a system and tickets.

## 2. Product context

DealMaster is a gamified enterprise-sales simulator. The player is an Account Executive working a buying committee. The content is structured as Pillars → Drills (for example, "Pillar 02 · Drill 2 of 3: Tailor value to the committee"), with 5 turns per drill. QA site: bennettpcarroll-consult.github.io/AI-GTM-Deal-Master.

| Surface | What's on it today | The player's job |
| --- | --- | --- |
| Brief | Five stakeholder cards, drill briefing, account intel, deal ledger (A$1M ACV, % floor), signals to win (Economic buyer, Decision criteria), deal pod (Meera SE, Marcus RVP, Anouk Deal Desk), pre-call play choice, "Carried in" champion from the last drill | Understand the mission, pick a play, enter |
| Boardroom turn | Speaking stakeholder card with inner-thought bubble, serif quote on a table, other stakeholders as chips, Meera's #call-backchannel card, HUD (progress, ledger, signals, carried in, backchannel), three choice cards (keys 1–3) | Read the room, choose a line |
| Consequence | Your line + move tag ("Getting defensive") + explanation, stakeholder reaction + grade ("Soft."), ledger change, signals lit, Meera tip, See elite move, See your debrief | Understand cause and effect, then continue |

The audience is enterprise sellers and the hiring managers they show it to. It must feel premium, editorial and alive within 10 seconds.

**Keep these brand assets:** the cream editorial palette, serif italic quotes, pencil-sketch portraits, keyboard-first play and the simulation disclaimer. The problem is hierarchy, timing and motion, not taste.

Confirm in code how the "% floor" and signals are calculated before writing feedback specs that depend on them.

## 3. North-star rule: one hot zone per beat

At any moment, exactly one element asks for attention, and everything else steps back. A turn is a sequence of beats, and each beat lights one thing. The brief has its own four beats: Mission → Who matters → Choose your play → Enter.

&#91;embedded content: one turn · 7 beats, 1 loop\]

Turns 1–4 loop back to Speak; after Turn 5 the drill hands off to the debrief. The accent marks the only beat that waits for the player.

Treat everything below as a starting proposal. Improve it, but justify every change.

**Attention levels.** Every element on screen sits at one level per beat.

| Level | Use it for | Starting treatment |
| --- | --- | --- |
| L0 Ambient | Not relevant this beat | 40–50% opacity, desaturated, no shadow, no motion |
| L1 Context | Readable, available on demand | Full opacity, hairline border, flat |
| L2 Active | Relevant to this beat | Raised: soft shadow, scale 1.02, 2px accent ring |
| L3 Act now | The one thing to see or do | L2 plus a one-shot pulse (2 cycles, about 1.4s), then a slow breathe or a static glow |

Budget: at most one L3 and two L2 elements at any beat. If two things need attention, sequence them.

**Colour semantics.** Each colour has one job.

| Colour | Reserved for |
| --- | --- |
| Ink black | Player action only: choice cards, the primary CTA, the "You" seat |
| Green | A signal gained or a good outcome |
| Red | A cost or risk: floor lost, a misstep |
| Amber | Caution: a stakeholder cooling or a risk building |
| One focus accent from the existing palette | Rings and glows on L2/L3 elements |

Black currently also marks speaker badges, thought bubbles and tooltips. Move those off black so black means "act here".

**Motion tokens.** Every animation must answer either "what changed?" or "where now?".

| Token | Duration | Use |
| --- | --- | --- |
| micro | 120 ms | Hover, press, focus ring |
| state | 240 ms | Card raise, dim and undim, chip value change |
| scene | 400–500 ms | Beat transitions, choice tray rising, chosen line travelling to the table |

Use ease-out `cubic-bezier(0.2, 0.8, 0.2, 1)` for most motion. Use a spring for commits (stiffness about 300, damping about 28) if the stack has Framer Motion.

Under `prefers-reduced-motion`, drop scale and travel. The pulse becomes a static 2px ring with a glow. Deltas still appear, just without movement.

## 4. Starting hypotheses: verify, don't trust

These come from three screenshots: the Brief, Turn 1 and the Turn 5 consequence. Confirm or refute each with evidence, and add what's missing. Keep these IDs. New findings continue the series (G7, B6…).

**Global**

| ID | What I see | Direction to test |
| --- | --- | --- |
| G1 | Flat figure–ground. Table, cards, chips and HUD share near-identical cream fills and 1px borders, so nothing reads as foreground. | Depth through the L0–L3 system: light, shadow, scale, dimming |
| G2 | No beat choreography. On the player's move, the scene doesn't dim and the choices don't rise. | Scene drops to L0, choice tray rises to L3 |
| G3 | Black is overloaded: speaker badges, thought bubbles, the selected pre-call play, the "You" seat and the CTA. | Black for player action only |
| G4 | HUD noise. About eight equal-weight chips and icons run along the top, with no legend. Green and grey status dots have no stated meaning. | Group into Score (ledger + signals) and Team (pod + backchannel); hover legends; one meaning per dot |
| G5 | Changes are silent. Ledger, signals and backchannel count swap in place. | Animate every change at the point of change, with a delta label |
| G6 | Fold risk. A large, mostly empty table pushes "Your move" toward the fold on a 1280×800 or 1440×900 laptop. | Measure, then shrink the table or dock the tray |

**Brief**

| ID | What I see | Direction to test |
| --- | --- | --- |
| B1 | Five stakeholder cards carry equal weight, though the briefing names two protagonists (Harriet, Callum). | Promote the two, dim the three |
| B2 | The win condition ("Signals to win 0/2") sits small in the right rail. | Make it the mission header: win Economic buyer + Decision criteria, protect A$1M |
| B3 | Two heavy black blocks compete: the selected pre-call play and "Enter the room". The selected play's grey-on-black text reads as disabled. It's unclear whether the player chose it, and what "Aligns your pod" changes. | One primary CTA; play cards with a clear selected state and a one-line consequence each |
| B4 | "Carried in: Harriet Aldridge" is a continuity mechanic hidden behind "Show" in the footer. | A badge on Harriet's card: champion carried in from the last drill |
| B5 | A full card row is spent on "Press Enter to start". | Fold the hint into the CTA, which already shows an Enter keycap |

**Boardroom turn**

| ID | What I see | Direction to test |
| --- | --- | --- |
| T1 | Speech and thought compete. The quote and the inner thought ("Measuring how this fits budget, risk gates, and timeline") are both prominent. The thought uses the same black tooltip style as system UI. | Thought is hidden information, the most game-like asset. Give it its own layer and a delayed reveal |
| T2 | Meera's card overlaps the table corner like a toast, at full weight every beat. Her tip ("Focus on value messaging…") is generic, not tied to the line just spoken. | Meera rises to L2 only when she has something specific; otherwise she collapses to an unread count |
| T3 | "YOUR MOVE" is a small grey label. The three choice cards are identical, with big empty number badges and "Keys 1–3" in tiny type. | Tray at L3 on the Your-move beat; hover, focus, pressed and committed states; keycap badges |
| T4 | The table is a large empty trapezoid working as a quote card. | Make it a live scene (who's leaning in, gaze lines, stance) or shrink it and give the decision the space |
| T5 | Harriet's chip says "CRO". In a sales product, CRO reads as Chief Revenue Officer. | "Chief Risk Officer" or "Risk" |

**Consequence**

| ID | What I see | Direction to test |
| --- | --- | --- |
| C1 | The biggest moments are the smallest pixels. The floor drop (100% → 96%) is a thin red outline on a chip in the top-left corner. Both win signals lighting (2/2) is a dot colour change. | The delta appears where the eye is, then travels to the HUD chip, which counts up or down |
| C2 | Feedback channels disagree. The move tag says "Getting defensive", Meera says "Too passive" and the reaction grade says "Soft." | One feedback stack: verdict → why → what to do next, with all channels agreeing. If they come from different sources, raise a logic ticket |
| C3 | "Soft." has no owner. It's unclear whether it grades her stance or your move. | Label it ("Harriet: softening") or fold it into the verdict |
| C4 | Harriet's inner thought ("Waiting for hard proof before committing political capital") is the payoff insight, styled as a tooltip. | Stage it as the reveal of the turn |
| C5 | Three CTAs compete at the climax: "See elite move", "New tip from Meera", "See your debrief". Turn 5 of 5 gets no ceremony. | One primary CTA (debrief), quiet secondaries, and a drill-complete moment with the score |
| C6 | The backchannel badge drops from 2 to 1 between Turn 1 and Turn 5 with no visible read event. | Check the unread logic |

## 5. Method: run these passes in order

Seven passes, each feeding the next. Don't skip ahead to fixes before Pass 2 has a baseline.

### Pass 0: Capture

Run the app locally or on the QA site. For one full drill, capture every distinct state at 1440×900, 1280×800 and 390×844. That means the Brief, each beat of each turn, the consequence, the debrief, plus hover, focus and keyboard states on the choices. Record the full drill as a video or GIF. Name files `r1_<screen>_<beat>_<viewport>.png`. If you can't run the app, work from the three screenshots and lower your confidence ratings.

### Pass 1: Beat map

For every screen and beat, record five things: the intended first look; the actual first look (squint test: blur to 8px); the competing elements; what the player should do; and what tells them.

### Pass 2: Score the baseline (this defines "5x")

| Metric | How to measure | Round 1 target |
| --- | --- | --- |
| Focal clarity (1–5) | Blur to 8px. Is there one obvious focal point? | 4.5+ on every beat |
| Next-move clarity (1–5) | Could a first-time player say what to do within 3 seconds? | 4.5+ on every beat |
| Cause-and-effect visibility (1–5) | Is every state change animated, labelled and within about 300px of the eye? | 5 on consequence beats |
| Feedback coherence (1–5) | Do the move tag, Meera, the reaction and the score all say the same thing? | 5 |
| Aliveness (count per turn) | Responsive state changes in one turn: hovers, reveals, reactions, deltas, portrait changes | 5× the baseline |
| Competing hot elements (count per beat) | Elements at L2 or above at the same time | At most 1 L3 + 2 L2 |
| Time to first move (seconds) | Turn appears → correct choice keypress. Human test only; skip if not possible | Half the baseline |

Also record, per screen, the number of distinct font sizes and weights, the colours carrying meaning, and the WCAG contrast of focal versus ambient elements.

### Pass 3: Lens teardown

Log findings through each lens:

1. Visual hierarchy and figure–ground
2. Focus choreography: beats, dimming, spotlight, sequencing
3. Affordance and next-move clarity, including keyboard and focus rings
4. Feedback and juice: deltas, reactions, sound hooks
5. HUD and information architecture: what lives where, legends, progressive disclosure
6. Characters and presence: portraits that react, gaze, stance, who's leaning in
7. Coaching layer: when Meera speaks, what she says, how she ranks against the move tag
8. Pacing and ceremony: turn rhythm, the drill climax, the debrief handoff
9. Typography and colour semantics
10. Accessibility and motion safety: WCAG AA, reduced motion, screen-reader announcements for deltas, keyboard order
11. Responsive: laptop fold, tablet, phone

### Pass 4: Benchmarks

For the top 5 problems, cite one benchmark each. Name the specific mechanic to borrow, not the vibe.

| Product | Mechanic to borrow | Where it applies in DealMaster |
| --- | --- | --- |
| Into the Breach | Telegraphs enemy intent before you act | Show what each stakeholder is about to care about |
| Slay the Spire | One intent icon above each enemy | A one-glyph stance per stakeholder |
| Disco Elysium | Inner voices as their own visual layer | Inner thoughts and Meera's backchannel |
| Reigns | One decision per screen; meters move on every choice | Choice tray, ledger and signals |
| Duolingo | An instant verdict at the point of answer | The consequence beat |
| Ace Attorney | Staged dramatic beats: zoom, hold, reveal | Payoff reveals and the drill climax |
| Hades | Choice cards that preview their effect | Pre-call play; choice cards after commit |
| Linear, Arc | Calm premium UI with crisp focus states | Focus rings, keyboard hints, overall polish |

### Pass 5: Prescribe

For each finding, write a fix spec precise enough to build without a designer. Cover the component, its states, tokens (size, colour, elevation), motion (trigger, duration, easing, order), copy and the reduced-motion fallback. Prefer fixes that build the system (attention levels, beat state machine) over one-off patches.

### Pass 6: Prototype the top 3

Build throwaway single-file HTML or React prototypes, each shown before and after:

1. **Your-move beat:** scene dims, tray rises, every choice state works (hover, focus, pressed, committed).
2. **Consequence beat:** the delta appears where the eye is and travels to the HUD; signals light; one coherent feedback stack.
3. **Brief:** mission header, the two protagonists promoted, one primary CTA.

## 6. Guardrails

These hold for every finding, spec and prototype.

- **Don't touch game logic.** Leave scoring, scenario content and stakeholder dialogue alone. Where logic causes a UX problem (C2, C6), raise a separate logic ticket.
- **Motion carries meaning.** Every animation answers "what changed?" or "where now?". No ambient loops, except one breathe on the L3 element.
- **One L3 at a time.** If two things want attention, sequence them.
- **Keep the brand.** Add depth through light, shadow, scale and dimming, not new colours or a new aesthetic.
- **Keyboard-first gets better, not worse.** Every beat shows a key hint next to its hot element.
- **Accessible by default.** Meet WCAG AA contrast, honour `prefers-reduced-motion`, and announce score changes to screen readers.
- **Keep the simulation honest.** Cited public facts and invented people stay labelled as they are now.
- **Evidence over opinion.** Every finding cites a screenshot file, a component or selector, or a measured value.

## 7. Output format: return exactly this

This is the filter-back contract. Keep these headings and IDs stable across rounds so each round can be compared with the last.

- **A. Executive read** (150 words max): the three root causes of "flat".
- **B. Scorecard:** beat × metric table from Pass 2. Fill the Baseline column; leave an empty After column for the next round.
- **C. Beat map:** the table from Pass 1.
- **D. Findings:** one row each, with these columns:
  - ID (G/B/T/C prefixes, continuing the series)
  - Screen · beat
  - Lens (from Pass 3)
  - Severity: P0 blocks understanding, P1 hurts engagement, P2 polish
  - Evidence (file, component or measurement)
  - Why it hurts the player
  - Fix spec
  - Effort: S (half a day or less), M (1–2 days), L (3+ days)
  - Confidence: high, medium or low
- **E. Attention system spec:** the final attention levels, colour semantics, motion tokens and beat state machine (states, triggers, what's hot in each). Write it as tokens and constants the code can import.
- **F. Build tickets:** 8–15 tickets, ordered by impact ÷ effort, in the template below.
- **G. Prototypes:** paths to the 3 prototypes plus before/after images.
- **H. Open questions:** 5 at most, each with your recommended default.

Ticket template:

```markdown
### UX-01: Spotlight the Your-move beat
Findings: T3, G2, G3
Files likely touched: <paths>
Spec: <component, states, tokens, motion, copy>
Acceptance criteria:
- Given the stakeholder's line has finished, when the Your-move beat starts, then the scene drops to L0 and the choice tray rises to L3 within the scene duration.
- Given reduced motion is on, then the tray shows a static ring and nothing scales or travels.
- Given keyboard only, then keys 1–3 select, Enter commits, and the focus ring is visible on the selected card.
Visual check: recapture r1_turn1_yourmove_1440x900.png. The tray is the only lit element.
Out of scope: changes to choice copy or scoring.
```

## 8. Round 2: coding kickoff prompt

Once the sprint is cut, paste this into the agent with the chosen ticket IDs filled in.

```text
Implement tickets [UX-__ … UX-__] from docs/ux-teardown-r1-output.md.

Order of work:
1. Build the attention system from section E first: shared tokens (levels, colours, motion) and one beat state machine that every drill screen reads from (for example a useBeat() hook, if this is React). No ticket may ship its own one-off animation values.
2. Add a dev-only attention overlay, toggled by a key, that labels every element with its current level (L0–L3) and flags any beat with more than one L3 or more than two L2.
3. Then build the tickets in the order listed, one commit or PR per ticket, titled with its ticket ID.
4. After each ticket, recapture the screenshots named in its Visual check at 1440x900 and 390x844 and attach before/after.

Rules:
- Don't change scoring, scenario content or dialogue. If a ticket needs a logic change, stop and ask.
- Every ticket must work with prefers-reduced-motion on and with keyboard only.
- When all tickets are done, re-run Pass 2 from docs/ux-teardown-r1.md and fill the After column of the scorecard.
```
