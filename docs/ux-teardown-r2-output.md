# UX/UI teardown, Round 2: Claude's read and the merged plan

Dec 13, 2026 · Claude (Opus 5.5) · prompt: `docs/ux-teardown-r2.md`

Sections A to H are Claude's read, written sealed before the second opinion came in. Section I merges it with Antigravity's read (`docs/ux-teardown-r2-antigravity.md`) into the plan of attack.

Captures: project files `ux-teardown-r2/screen-pack/` (175 states of Pillar 01 · Drill 1, Foundation Models × Banking, at 1440×900, 1280×800 and 390×844, plus video). The capture script is `docs/ux/r2/tools/capture.cjs`, built from `main` after PRs 243 to 245.

## A. Executive read

The room now reads. It does not yet live. Three root causes:

1. **A monologue, not a meeting.** Each beat has exactly one live person. Three of the four seats are furniture, and they never react to what you said. Your own line never enters the room: it appears as a receipt in the dock. Between the reply and the verdict, the content holds still for 1 to 2 seconds while only opacity fades.
2. **The deal has no physical reality.** The table, the biggest element on screen, is an empty trapezoid. The numbers buyers give, the documents an AI deal runs on (model risk review, eval pack, security questionnaire, pilot plan) and the passage of a twenty-minute meeting exist only as words.
3. **The help ends at the score.** The debrief grades you, but hands you nothing to take into a real meeting. There is no talk track to keep, no follow-up to send, no next meeting set.

The surprise: the repo already has a voice director (`src/lib/audio-director.ts`, role-tuned Web Speech plus 14 pre-recorded clips in `public/audio/`). The room creates it and never calls it.

## B. Scorecard

### Round 1, After column (from the R2 captures)

| Beat | Focal | Next move | Cause → effect | Coherence | Hot elements | Before → After notes |
| --- | --- | --- | --- | --- | --- | --- |
| Brief | 2.0 → 3.5 | 3.5 → 4.0 | n/a | n/a | 3 → 2 | CTA above the fold at 1280×800 (679px), ink-border play; still four equal face cards |
| Your move | 2.5 → 4.0 | 3.0 → 4.5 | n/a | n/a | 5 → 2 | Tray lit, keys inline; proof-chip bar (keys Q–R) still competes on some beats |
| Consequence · strong | 2.5 → 4.0 | 4.0 → 4.5 | 2.0 → 4.0 | 3.5 → 4.5 | 6 → 3 | Beats play; "X hears" layer; verdict + delta + why |
| Consequence · miss | 2.0 → 3.5 | 3.5 → 4.5 | 1.5 → 4.0 | 2.0 → 3.5 | 7 → 4 | Coach card arrives as a red slab over the stage on the same beat as the verdict (C9) |
| Last turn | 2.0 → 3.0 | 3.0 → 4.5 | 1.5 → 3.0 | 2.0 → 4.0 | 7 → 3 | One CTA; the climax is 3 lines of 12px (C10) |
| Debrief | 4.0 → 4.0 | 3.0 → 3.5 | 3.0 → 3.5 | 2.0 → 4.0 | 2 → 2 | Rewind gone, trust from posture; phone header collides (C11) |
| Aliveness per turn | 4 → ~14 sequenced | | | | | Beats, posture, delta, hears and ledger now land in order |

### Round 2 baseline (1–5)

| Beat | Alive | Real (enterprise AI) | Useful (Monday) | Focal | Cause → effect | After |
| --- | --- | --- | --- | --- | --- | --- |
| Brief | 1.5 | 2.5 | 2.5 | 3.5 | n/a | |
| Your move | 2.0 | 2.5 | 2.0 | 4.0 | n/a | |
| Reply → read | 2.0 | 3.0 | 3.0 | 4.0 | 4.0 | |
| State | 2.5 | 2.0 | 3.0 | 3.5 | 4.0 | |
| Last turn | 1.5 | 1.5 | 1.5 | 3.0 | 3.0 | |
| Debrief | 1.5 | 2.0 | 2.5 | 4.0 | 3.5 | |

Pass 2 counts for one drill (7 turns):

| Measure | Baseline | Round 2 target |
| --- | --- | --- |
| Life events per turn (a person in the room causes them) | ~2: the speaker speaks, and the speaker's posture word may change | ≥ 6: you speak, the buyer replies, 1–2 listeners react, a note is taken, an artifact lands or moves |
| Dead air ≥ 600ms (content unchanged while the player waits) | 1–2 per turn: reply → read/state, ~1.2–2.0s (`r2_turn3_t450` ≈ `t1700`) | 0: every hold carries a listener reaction or speech pacing |
| Realism anchors on screen | 2: the backchannel channel name and the ledger (ACV, floor) | ≥ 5: meeting chrome, an agenda, AI notetaker, artifacts on the table, next step agreed |
| Takeaways after a drill | 1: moves to sharpen, which shows the strong line | 3: talk track to keep, follow-up to send, next meeting set |

## C. Aliveness log (turn 3, `r2_turn3_*_1440x900`, trap pick)

| t (ms) | What changes | Who causes it |
| --- | --- | --- |
| 0 | Choice pressed; tray locks | You |
| 60 | Dock shows `You: "Can we use 40 percent…"`; quote on the table swaps to Gemma's reply | System (your line never appears on the table) |
| 60–450 | Scene fades from L0 back to L1 | System |
| 450–2400 | **Dead air.** Same quote, same seats, same dock. Only opacity transitions are moving. | Nobody |
| ~2500 | "Gemma hears" layer rises; posture flips Engaged → Skeptical; ledger chip turns leak with 90%; verdict "Flagged.", "−10% floor", why line; Marcus's coach card slides in, red, 157px | Everything at once on one beat, plus the coach |
| 3500–5000 | Coach card holds; nothing else | |

Jisoo, Farah and Malcolm sat through a −10% trap with no visible reaction.

## D. Findings

| ID | Screen · beat | Lens | Sev | Evidence | Why it matters | Fix spec | Effort | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T9 | Room · reply → state | Ensemble | P1 | Non-speaking seats never change within a turn. `wide-table-stage.tsx` renders only the speaker's posture change; no listener state exists (`r2_turn3_t5000`). | A meeting where three people are statues reads as a quiz. Listener reactions are the cheapest life there is. | **Listener reactions.** On `state`, any seat whose `postureFor` changed between `prevRoom` and `room` plays one reaction: lean in (translateY −2px, ring ink 1px) or lean back (translateY +2px, opacity .8), with the posture word cross-fading. Duration `dur.scene`, one per seat, staggered by `beat.stagger`. Stays at L1, never L2. Reduced motion: word swap only. Data exists; no logic change. | M | high |
| T10 | Room · commit | Ensemble | P1 | The player's line shows only in the dock receipt (`ReactionCard` "You:"). The You seat never speaks on the table. | Turn-taking is the basic grammar of a meeting. Without it the buyer talks to no one. | **You speak first.** On `commit`, your line rises from the You seat onto the table (`t-item` serif upright, charcoal, L2). On `reply` it shrinks to L0 above the buyer's quote, then leaves. The dock receipt goes. Reduced motion: appears in place. | M | high |
| T11 | Room · reply | Pacing | P1 | Content is unchanged from 450ms to about 2.4s (section C). `replyDwellMs` holds a static line. | Dead air reads as lag, not drama. | **Speech pacing.** The reply reveals in clause chunks (split on `,;.—`) at the dwell `replyDwellMs` already gives. The speaker's seat shows a speaking state: 3 bars, CSS height keyframes from `MOTION`, which stop when the line completes. Reduced motion: whole line, no bars. | S | high |
| T12 | Room · all | Realism, voice | P1 | `AudioDirector` is constructed in `room-session.tsx:290` and `playTurn` is never called. 14 clips exist in `public/audio/d1–d3`. Role voice profiles exist (`VOICE_PROFILE`). | The most life-like upgrade available is already built and dark. | **Voice, opt-in.** A "Voices" switch beside Sound (default off). On `reply`, call `playTurn` with the pre-baked clip when it exists, else Web Speech with the role profile. The reveal's reply dwell waits for `onSpeakingChange(false)`, capped. A trial first (concept E2). | S | med |
| T13 | Room · state | Artifacts | P1 | The table interior is ~60% of the stage and holds only the quote (`r2_turn1_yourmove_1440x900`). Verified quotes dock in the ribbon pill (`QuoteDock`), off the table. | What you win should pile up where everyone can see it. | **Evidence on the table.** When a signal opens or is verified, a paper card (warm paper, hairline, `t-chip`) lands on the table's near edge: signal name + the buyer's verbatim fragment, ≤ 8 words. Verified cards are full ink; opened cards dashed. Max 3 visible, the rest stack. Built from bindings; no logic change. | M | high |
| T14 | Room · all | Time | P2 | Gemma opens with "We have about twenty minutes" (turn 1); nothing on screen tracks the meeting. AGENTS bans timers. | Real meetings have an agenda and an end. | **Agenda, not a countdown.** The progress bar's segments become agenda items from the drill's beats (e.g. "Open · Metrics · Budget · Next step"), and the current one is labelled. No clock. Logic version (rambling costs agenda time): L-05, Benney's call. | S | med |
| T15 | Room · your move | Focus | P1 | The proof-chip bar (Pin 2 proofs, keys Q–R, 4 chips) sits above the choices with its own hotkeys (`r2_turn3_yourmove_1440x900`). Two input systems on one L3 beat. | The decision splits in two. | **Proofs in your hand.** Chips move to the You seat as a small hand (L1). Pinning becomes the step before choosing on the beats that use it (keys Q–R stay). Tray label "Your move · 2 proofs pinned". | M | med |
| T16 | Room, debrief, strip | Coherence | P1 | Three posture vocabularies: seats say Engaged / Neutral / Skeptical (`postureMeta`), the phone strip says Leaning in / Open / Guarded (`room.json` `posture`), and the debrief says Leaning in / Warm / Guarded. | The same person is described three ways. | One vocabulary from `room.json` `posture` everywhere; `postureMeta` reads it. Gate: no posture literal in components. | S | high |
| T17 | Room · seats | Ensemble | P2 | Every seat is the same compact pill. The person who holds this drill's signal (e.g. the CFO for economic buyer) looks like everyone else. | Power is invisible, and power is the game. | The holder of a target signal sits at the head of the table (`far-center` slot) and gets the larger receded card (180px). No badge. | S | med |
| C9 | Room · state (miss) | Coaching | P1 | On a miss the coach card arrives red (leak-soft fill, leak border), 157px, over the stage's right side, on the same beat as the verdict (`r2_turn3_t3500_1440x900`, phone `r2_turn3_t3500_390x844` pushes the dock down). | A third voice louder than the verdict; red now means two things. | The coach on a miss posts on `next`, not `state`, at L1 with a neutral surface and a leak dot only. One line. Red stays the verdict's. | S | high |
| C10 | Last turn | Ceremony | P1 | "Drill complete · 0/2 signals · 86% floor · Forecast: Pipeline" is 3 lines of 12px in the dock corner (`r2_final_consequence_1440x900`). | The end of a meeting is its biggest moment. | **The meeting ends.** On the last `state`: listeners settle, the table clears to the evidence cards won, and the closing line lands in serif: the next step agreed (from `whoIsNext` / the next drill's opener) or "Send me something in writing" on a fail. Then a single row: signals, floor, forecast before → after with the bell. 1.2s total. Then "See your debrief". | M | high |
| C11 | Debrief · phone | Responsive | P0 | Kicker, progress and "Deal · Pipeline" overlap at 390 (`r2_debrief_390x844`). | Broken chrome on the screen that tells you how you did. | The debrief top bar uses the room's `flow-bar` layout; hide the kicker below `sm` as the room does. | S | high |
| C12 | Last turn · phone | Responsive | P2 | Drill-complete block wraps to 4 lines beside the CTA (`r2_final_consequence_390x844`). | Cramped climax. | Stack the block above the CTA below `sm`. | S | high |
| C13 | Debrief | Usefulness | P1 | Leads with "Not yet. 43%"; the deal story (who moved, what you won) sits below a stats grid. | A score is the school frame; a deal update is the job frame. | Lead with the deal: one line per person who moved ("Jisoo: Guarded after the headcount question"), signals won as evidence cards, then the score. | M | med |
| C14 | Debrief | Transfer | P1 | "Moves to sharpen" shows the strong line, but there is no way to keep or export a talk track. The recap memo PDF exists at pillar level only. | Demonstrable help means something you use on Monday. | **Your talk track.** A card under Moves to sharpen: the 3 strongest lines of this drill (yours where you nailed them, the elite line where you missed), with a Copy button and "Add to deal memo". Zero typing. | S | high |
| B7 | Brief | Realism | P1 | The brief reads as a document (`r2_brief_entry_1440x900`). | The 2 minutes before a call are a moment: invite, attendees, prep, a plan. | **The invite.** The brief's top becomes a calendar card: "Thu 10:00 · 20 min · Video", attendee faces in a row, an agenda of 3 items from the drill's signals, then the play. | M | med |
| B8 | Brief | Focus | P2 | Four equal face cards; the target-signal holders aren't promoted (UX-09 not built). | You don't know who to work. | Build UX-09's "who matters": the two signal holders as raised cards with the signal they hold, the rest at L0. | M | high |
| G10 | Room | Craft | P1 | 14 shadowed boxes at Your move 1440 (`metrics_1440x900.json`): stage card, dock card, seat cards, ribbon pills, coach. | Shadow inflation flattens elevation and reads as "card soup", not premium. | **One room surface.** The stage and the dock become one continuous surface (one radius, one hairline). Shadows only at L2 (`lift`) and L3 (`float`). Ribbon pills become text with hairline separators. Target ≤ 4 shadows. | M | high |
| G11 | Room · HUD | Craft | P2 | The game's score (ACV, floor, signals) is the smallest text on screen (12px chips). | Stakes should look like stakes. | **Deal strip.** ACV · floor · signals at `t-item` tabular, with ticks between, animated on change (count step per `beat.stagger`). Same footprint, less chrome. | S | med |
| G12 | Room | Sound | P2 | Sound cues exist (tick, miss, bell, tension) but fire on commit, not per beat. | Sound sells beats. | Map cues to beats via `reveal.at`: tick on commit, soft paper sound when an evidence card lands (a new `tone` in `sound.ts`), miss on a leak `state`, bell on the forecast move. | S | med |

## E. Concepts (looking around corners)

**E1. The buyer's AI is in the room.**
- *The moment:* a slim "Notes · AI notetaker" line in the corner writes what the buyer's side captured, after each move: "Vendor proposed a 40% target before asking for our baseline." At the end, the recap the buyer's AI sends to the CFO who wasn't there decides how the deal travels.
- *Why it's true:* in 2026 most enterprise meetings run Copilot, Gemini or Otter notes. What the AI writes is what the absent stakeholders read. Sellers are learning to sell to the transcript.
- *Foundation:* the authored "hears" lines (`outcome.heard`) are exactly this content. It is the hears layer made public and persistent. No new copy is needed for v1.
- *Smallest trial:* on one path, render the hears lines as a notes rail, plus a 3-line AI recap on the debrief. Measure whether players open it.
- *Risk:* it says the same thing twice as the hears layer. So pick one home: the notes rail replaces the layer, or the layer feeds the rail.

**E2. Voices.**
- *The moment:* Gemma's line is heard, not just read. Tone carries the posture.
- *Why it's true:* real meetings are spoken. Listening while choosing is the actual skill.
- *Foundation:* `AudioDirector`, `VOICE_PROFILE`, 14 pre-baked clips, and the Sound switch.
- *Smallest trial:* opt-in "Voices" on Pillar 01 Drill 1 of the paths with clips. Web Speech fallback elsewhere, behind the same switch.
- *Risk:* robotic system voices cheapen it. AGENTS notes voice boss fights are deferred; this is playback only, with no voice input.

**E3. The deal lives between meetings.**
- *The moment:* after the debrief, an email from the buyer lands, built from the closing line and `whoIsNext`. You pick the follow-up from 3 options (zero typing): recap plus next step, a proof attachment, or loop in the CFO. Your pick sets who opens the next drill and what they bring.
- *Why it's true:* deals are won in follow-ups and multi-threading, not only in rooms.
- *Foundation:* `carryFrom` already carries the last quote and the cold people into the next drill. The follow-up choice would steer it.
- *Smallest trial:* UI only, with the follow-up as a framing choice that doesn't change the carry. The logic version is L-06.
- *Risk:* adds a tap between drills. Keep it to one screen.

**E4. The table as an evidence board.**
- *The moment:* the table fills with what you won: numbers, the budget owner's name, the eval criteria. On the next drill the board opens with last meeting's cards.
- *Why it's true:* account plans and MAPs are exactly this, a shared board of what is known.
- *Foundation:* bindings, `QuoteDock`, `carryFrom`, the deal canvas (`canvas.test.ts`).
- *Smallest trial:* T13 on one drill, with the carry-over cards on drill 2.
- *Risk:* clutter. Cap it at 3 visible cards.

**E5. A visible arc of getting better.**
- *The moment:* on the path, each drill node shows a tiny strip of your move-by-move results, and the debrief says "Your first-pick rate on budget questions: 40% → 75% this week".
- *Why it's true:* a hiring manager wants to see improvement, not a badge.
- *Foundation:* `SessionRecord`, picks, skills mastery and reps.
- *Smallest trial:* the debrief line only, for one skill family.
- *Risk:* thin data early on. Show it only after 3 sessions on a skill.

## F. Build tickets (ordered by impact ÷ effort)

| Ticket | What | Findings | Effort |
| --- | --- | --- | --- |
| UX-15 | One posture vocabulary everywhere + gate | T16 | S |
| UX-16 | Coach posts on `next` at L1, neutral surface; red stays the verdict's | C9 | S |
| UX-17 | Phone debrief top bar and phone climax stack | C11, C12 | S |
| UX-18 | You speak first: your line on the table on `commit` | T10 | M |
| UX-19 | Speech pacing: clause reveal + speaking bars | T11 | S |
| UX-20 | Listener reactions on `state` from posture deltas | T9 | M |
| UX-21 | Evidence cards land on the table (max 3) | T13, E4 | M |
| UX-22 | The meeting ends: climax on the last turn with the closing line and forecast move | C10 | M |
| UX-23 | Your talk track: copyable 3-line card on the debrief | C14 | S |
| UX-24 | One room surface, shadow budget ≤ 4, deal strip at `t-item` | G10, G11 | M |
| UX-25 | Agenda segments on the progress bar | T14 | S |
| UX-26 | Sound per beat (new paper cue) | G12 | S |
| UX-27 | Brief as the invite + who matters (UX-09 remainder) | B7, B8 | M |
| UX-28 | Voices, opt-in trial (E2) | T12 | S |
| UX-29 | Proofs in your hand | T15 | M |
| UX-30 | Debrief leads with the deal story | C13 | M |
| UX-31 | Signal holder at the head of the table | T17 | S |

Logic tickets (Benney's call, not built with UX):
- **L-05.** Agenda time as a cost: a weak move spends an agenda slot.
- **L-06.** The follow-up choice steers the next drill's opener (E3).
- **L-07.** The AI notetaker recap affects absent stakeholders' starting posture (E1, v2).

Acceptance for every ticket:
- It works on all paths.
- It respects reduced motion and keyboard-only play.
- It keeps the attention budget at 1 L3 and 2 L2 per beat (`attention.test.ts`).
- It adds no animation library or new accent colour.

## G. Prototypes

Not built yet in this round. The plan is to build the top 3 after the second opinion is in, so they reflect both reads: "You speak first + listener reactions + speech pacing" (one turn), the evidence-card table, and the meeting-end climax.

## H. Open questions

1. **Voices (E2).** Trial opt-in voice playback on the paths with recorded clips? Default: yes, off by default.
2. **AI notetaker (E1).** Should the notetaker become the home of the hears line, or sit alongside it? Default: replace the layer with a notes rail on desktop and keep the layer on phone.
3. **Agenda (T14).** Display only, or make it cost something (L-05)? Default: display only.
4. **Follow-up between drills (E3).** Worth one extra screen between meetings? Default: trial it on Pillar 01 only.
5. **CTA rule docs (carried from Round 1, H1).** Guardrails G02/G03 and AGENTS still say gradient while the room ships ink. Default: update the docs to match ink in the room, and keep the gradient on the path and landing.
6. **Table size (carried from Round 1).** Default: keep it, and let evidence cards (T13) use the space.

## I. Synthesis with Antigravity (2026-12-13)

Both reads were written without seeing the other. They agree on the diagnosis: the room is a monologue (listeners frozen, your line never lands, dead air), the table is bare, and help stops at the score. Antigravity found three live bugs this read missed, and this read found one it got backwards.

### I.1 Checked in code (main at `03e7f4f`)

| Antigravity claim | Verdict | Evidence |
| --- | --- | --- |
| T10: next turn's prompt flashes on the table before the reply | **True, P0** | `room-session.tsx` `tableTurn` falls back to `promptTurn`, and `commit()` has already advanced `room`, so turn N+1 shows from 0 to the `reply` beat |
| C12: Continue shows before the consequence lands | **True** | `ReactionCard` renders the `btn-ink-cta` with no `settled` check |
| T14: coach card enters 650 ms late, lifted, with a pillar ring | **True** | `team-aside.tsx` `STAGGER_ENTRANCE_MS = 650`, `shadow-lift`, `ring-scale/40` |
| G11: craft leaks | **True** | unread pill `bg-ink`, active seat `shadow-float`, tabletop eyebrow `t-micro uppercase` |
| C9: `whoIsNext` computed, never shown | **True** | debrief `next` is never read in JSX |
| L-05: `StanceTargetBeat` has a fixed answer tell | **True, and wider** | "Quantify" is always the elite move on every E3 beat. `RampSliderBeat` (C4) is the same: "≤75% with burst" is always elite. Neither shows the authored lines, so the player commits a sentence they never read |
| T12: un-hide `DealTableBoard` on desktop | **Rejected (confident)** | Hovering a move paints the lanes green for the elite move and red for the trap: an answer tell. The lanes are the same three generic lanes on every path, and it carries a 4 s red "Silence tells me…" nudge (a timer). Showing it on desktop would spread the tell to every player |

### I.2 Verdicts

| Antigravity item | Verdict | Becomes |
| --- | --- | --- |
| UX-15 spoiler + your line + thinking breath | **Adopt** (matches this read's T10) | W1 |
| UX-16 coach dock, 120 ms stagger | **Adopt** (matches C9) | W1 |
| UX-17 Continue gated on `state` | **Adopt** | W1 |
| UX-18 desktop DealTableBoard | **Reject**: answer tell. Retire the board from the room instead | W1 (retire) |
| UX-19 craft leaks | **Adopt**, folded into G10/G11 one room surface | W1 |
| L-05 Stance tell | **Adopt, widened** to Ramp. Both fall back to the authored lines | W1 |
| UX-21 + L-06 ensemble reactions | **Adopt** (matches T9). Cap 2 seats, posture-word line, no badge | W2 |
| UX-20 living table slips | **Adopt** (matches T13/E4). Max 3, from verified signals only | W2 |
| UX-25 + L-07 agenda strip | **Adapt**: phases yes. The "~20 min left" readout is a countdown in all but name (G07), so it goes to Benney | W2 phases, minutes = Benney |
| UX-27 12 s silence cue | **Reject**: an idle timer that pressures reading time; the timers ban covers it | — |
| UX-27 Foley cues | **Adopt** (matches G12), gain kept low, Sound setting respected | W2 |
| UX-22 clickable call timeline | **Adopt**. It inspects, it does not replay, so never-repeat holds | W3 |
| UX-23 deal-first headline + next meeting | **Adopt** (matches C13) | W1 next meeting, W3 headline |
| UX-24 + L-08 Monday follow-up | **Adopt** (matches C14). Verbatim buyer quotes only, open gaps named | W3 |
| UX-26 brief key seats + phone fold | **Adopt** (matches B7/B8) | W3 |
| H1 Oxenfree interrupt window | **Reject** for now: a timed window (G07). Antigravity also says hold | — |
| H2 local Deal Book | **Queue** after the Monday follow-up ships | Round 3 |
| H5 avatar 403s | **Queue**: sandbox-only so far; recheck in live-check | — |

Kept from this read that Antigravity did not raise: one posture vocabulary (T16), phone debrief top bar P0 (C11), voices from the dark `AudioDirector` (E2, opt-in, Benney), proofs in your hand (T15), signal holder at the head of the table (T17).

### I.3 Plan of attack

- **Wave 1, truth and continuity.** Spoiler fix and your line on the table; buyer thinking cue; Continue appears on `state`; coach enters with the beat, flat; retire the fixed-tell mechanics (Stance, Ramp, DealTableBoard) back to the authored lines; craft leaks; one posture vocabulary; phone debrief header; next meeting on the debrief.
- **Wave 2, a living room.** Listener reactions (2 seats max), evidence slips on the table, agenda phases, sound per beat.
- **Wave 3, help after the score.** Deal-first debrief, clickable call timeline, Monday follow-up (copy, zero typing), brief key seats and phone fold.

Benney's calls: agenda minutes readout; voices trial.

IDs: this read's UX-15 to UX-31 stay stable. Antigravity's tickets are cited as AG-UX-nn and AG-L-nn.

## J. Re-score after the build (2026-12-13)

Built in PRs 248 to 252. Captures: project files `ux-teardown-r3/screen-pack/` (`r3_*`, the same drill and viewports as the baseline, built from the branch after PR 252).

| Beat | Alive | Real | Useful | Focal | Cause → effect | What moved it |
| --- | --- | --- | --- | --- | --- | --- |
| Brief | 1.5 → 2.0 | 2.5 → 2.5 | 2.5 → 3.0 | 3.5 → 3.5 | n/a | Call notes in Brief › Account. Key seats (B7/B8, AG-UX-26) not built |
| Your move | 2.0 → 3.0 | 2.5 → 3.5 | 2.0 → 2.5 | 4.0 → 4.0 | n/a | Agenda phase in the bar, evidence slips on the table, silence tell, coach docked off the table |
| Reply → read | 2.0 → 3.5 | 3.0 → 3.5 | 3.0 → 3.0 | 4.0 → 4.0 | 4.0 → 4.5 | No spoiler flash, your line on the table, thinking dots, voices |
| State | 2.5 → 3.5 | 2.0 → 3.0 | 3.0 → 3.0 | 3.5 → 4.0 | 4.0 → 4.5 | Listener reactions, Continue waits for the state beat, one posture vocabulary |
| Last turn | 1.5 → 2.0 | 1.5 → 2.0 | 1.5 → 2.0 | 3.0 → 3.0 | 3.0 → 3.0 | Little: the climax (C10) was not rebuilt |
| Debrief | 1.5 → 2.5 | 2.0 → 3.0 | 2.5 → 4.0 | 4.0 → 3.5 | 3.5 → 4.0 | Deal-first headline, call timeline, Monday follow-up, next meeting, "up from X%". Focal drops a little: more on the page |

| Measure | Baseline | Target | After |
| --- | --- | --- | --- |
| Life events per turn | ~2 | ≥ 6 | ~5: you speak, the buyer thinks, replies (spoken), hears, 1 listener on about half the turns, a slip lands when a signal opens |
| Dead air ≥ 600 ms | 1–2 per turn | 0 | ~1 per turn on a strong pick: your line holds under 450 ms, then reply to read is quiet unless a voice plays |
| Realism anchors | 2 | ≥ 5 | 5: ledger, backchannel, agenda phase, evidence on the table, follow-up |
| Takeaways after a drill | 1 | 3 | 4: moves to sharpen, Monday follow-up, next meeting, call notes |

Still open, carried into Round 3: the climax (C10) and the phone climax (C12); the coach's red slab and stock "Careful—" line on a miss (C9; `anti-quiz.ts` critical messages); brief key seats (B7/B8); proofs in your hand (T15); signal holder at the head of the table (T17); one room surface and shadow budget (G10/G11 remainder); a path-specific deal board (authored lanes per interrupt); the agenda minutes readout and the interrupt window (held by Benney).
