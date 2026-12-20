# Deal room redesign spec: the Tactical Boardroom

Written 2026-12-20 from Benney's outside playthrough audit (Phases 1 to 4: friction audit, realism check, Concepts A, B and C, the "Tactical Boardroom" hybrid). It is a spec, not a build: nothing here ships until Benney picks a direction (section 7). Wave 1's verified defects already shipped in PR 342.

Method (BMAD, `docs/qa-method.md`): each claim was checked against the code on `main` and a local play of meeting 1 (Foundation Models × Banking) at 1440 and 390. Every proposal is judged against the decisions in `docs/qa/10x/guardrails.json` (G01 to G17), Round 8 (one question, one answer, one huddle), Round 11 (a conversation, not a quiz), the ink and aura art direction (`docs/art-direction.md`, PR 307) and `src/lib/tokens.ts`. Verdicts: **adopt**, **adapt** (the idea, in our system), **reject** (with the decision it would reverse).

## 1. Summary

**Recommendation: the Tactical Boardroom, in our ink.** Keep Concept A's table and faces (our strongest asset, G16). Take Concept B's discipline: one header row, the win conditions as live chips, the committee readable at a glance. Take Concept C's cadence: no dead dock, the lesson inside the exchange, your last line kept in view. Reject what would reverse a standing decision: killing the table (B), a scrolling transcript as the room (C), rewind (G14), colour tints and raw hex (G03, G15), spring physics (G01), and a verdict tag on every strong move (Round 11 T3), which goes to Benney as a decision instead.

Three new systems get full specs below: the **whisper rail** (the team in the room without a drawer), **room temperature** (sentiment that spreads, drawn in light, not colour) and the **inline signal highlight** (proof earned in the buyer's own words).

Build plan: Wave 2 (spine, huddle, signal highlight), Wave 3 (whisper rail and veto gravity), Wave 4 (room temperature trial and geometry polish). Each wave has a gate.

## 2. The room today (after PR 342)

Fixed in PR 342: the dock no longer collapses while a line plays; the "You · Speaking" pill and typing-dots race; sticky hover carried into the next turn; the dashed tether; the pill colliding with evidence slips at Meeting closed; the Flagged lesson now sits under the buyer's line; Brief opens from the left with no blur; the Brief coachmark sat behind the Win strip.

Verified and still open:

| # | Finding (audit wording) | What the code does | Status |
| --- | --- | --- | --- |
| O1 | Two header rows, five focal zones | Row 1 `flow-bar` (×, Brief, progress, Hints, Sound); row 2 `DealTelemetryRibbon` (Win chips left, pick chip and Team right) | Real |
| O2 | Fake dropdown | The HUD pick chip has a chevron; its peek repeats Meera's huddle line word for word, and Marcus says the play a third time in the Team drawer ("Opening play locked") | Real, a G13 breach |
| O3 | Meera twice in the huddle | Left column asks "How do we open?", right column answers once a pick is made; the answer is clipped by the footer divider | Real |
| O4 | The cost sheet never arrives | Meera says "I've prepped the cost sheet" in meeting 1; the cost sheet only opens once the economic buyer is proven (Round 14 W3). The proof chips on pin turns are the real delegated artifact but are not named as hers | Real (copy promises an artifact the meeting does not give) |
| O5 | Split causality on Hints | Hints switches the move-card intent chips and also filters coach messages into the Team count | Real |
| O6 | Win chip `+1` detached | The ledger delta badge sits at the ribbon's right edge, away from the chip that moved | Real |
| O7 | Dead floor band | `.wide-table-stage` uses `justify-content: space-evenly`; at 1440x900 about 120px of floor sits between the pedestal and the dock | Real |
| O8 | Side-seat stems misaligned | Side seats draw a horizontal stem that the quote card can overlap on long lines | Plausible; needs a geometry check in Wave 4 |
| O9 | Route lag on Prep meeting | Not measured in this pass; the huddle is client-rendered after the curriculum chunk | To measure (perf probe) |
| O10 | Strong moves feel silent | Deliberate since Round 11 T3; a captured signal shows "Unlocked · X" on the table | Decision for Benney (section 7) |
| O11 | Elite move hidden | One tap (E) since Round 8; the audit wants it side by side | Adapt (section 4.6) |

Timings today (`MOTION.beat`, PR 337): buyer line 250ms + 55ms a word, capped at 1.25s; your line 150 to 250ms; thinking 240ms; handoff 180ms; settle 250ms; miss hold 420ms. The audit's "loading state" feeling came from the dock collapse, not from slow timings: the turn is already about 2.5 to 3s.

## 3. Concepts A, B and C, judged

| Idea | Source | Verdict | Why |
| --- | --- | --- | --- |
| The viewport is the room; faces around a real table | A | **Adopt** (keep) | Our differentiator; portraits are the best art (G16, art direction) |
| Depth-of-field, speaker steps forward under a warm key light | A | **Adopt** (exists) | Speaker card lift and scene dimming already do this (attention system L0 to L3) |
| Quote floats off the speaker's side of the table | A | **Reject** | One reading position is faster than chasing the speaker; Round 11 put the line in one place on the table |
| Selected card compresses into a POV strip at the table rim | A | **Adapt** | The table already holds "You: ..." above the reply (Round 11 T1); the dock now says who has the floor. No second copy |
| One-row spine with live MEDDPICC chips | A, B | **Adopt** | Removes one focal zone; the chips already exist in row 2 |
| Kill the table; committee as a left rail of telemetry cards | B | **Reject** | Trades the room for a dashboard; senior sellers practise reading people, not rows. The "at a glance" goal is met by the spine and room temperature instead |
| Stance bars, "Alert", "Blunder" badges, chess-engine grades | B | **Reject** | G07 (no gauges), G06 (labels only); one posture word per seat stays |
| Inline signal phrase highlight that snaps into the chip | B, C | **Adopt** | Proof in the buyer's own words is our grading rule (AGENTS rule 3); full spec 4.5 |
| Scrolling transcript as the room | C | **Reject** | Becomes a chat app; the table already keeps your last line and the reply as one exchange |
| Rewind this beat [R] | C | **Reject** | G14: never repeat a question; a move stands |
| Whisper chip above the moves | C | **Adapt** | Into the whisper rail with strict triggers (4.3), never on every beat |
| Elite micro-tag on every strong move | C, hybrid | **Decision** | Reverses Round 11 T3 (Benney: the verdict word made it a quiz). Recommended alternative: reinforcement only when the move earned proof (4.5) |
| Options visible at 0.45 opacity while the buyer speaks | hybrid | **Reject** | Lets you read the answers before the question lands (Round 11 T4); PR 342's held dock removes the layout jump the audit wanted to fix |
| 450ms speaking beat, 750ms consequence | hybrid | **Adapt** | Map onto `planReveal` beats; our per-word reading time stays (a 40-word line cannot be read in 450ms) |
| Raw hex states (#DC2626, #059669, #FBFAFC), crimson rim, 1.04x scale, spring stiffness 420 | hybrid | **Reject** | G03 tokens only, G15 neutral room and one red per miss, G01 CSS motion only. Section 4 maps each state to tokens |
| Brief from the left, no blur | hybrid | **Adopt** (shipped PR 342) | |
| Opt-in sound cues | hybrid | **Adapt** | Reuse the three sounds in `sound.ts` (tick, low note, deal bell); no new audio |
| Keys B, E, H, W, 1 to 3 | hybrid | **Adapt** | B, E, L, C and 1 to 3 exist; add H (hints) and W (rail) |

## 4. The recommended room

### 4.1 Layout, 1440 × 900

```
┌───────────────────────────────────────────────────────────────────────────┐
│ ×  Brief   Meeting 1 · Opening · 2/7   Win ○ Metrics ● Economic buyer   ⓗ ♪ │  52px spine
├───────────────────────────────────────────────────────────────────────────┤
│        [Jisoo]                 [Farah · Veto]                    ┌───────┐ │
│ [Gemma]   ┌───────── table ─────────────┐   [Malcolm]            │ rail  │ │  stage (flex 1)
│           │ You: ...                     │                       │ 240px │ │
│           │ "Buyer line, serif"          │                       │ Meera │ │
│           │ ── lesson (miss only) ──     │                       │ Marcus│ │
│           └──────────────────────────────┘                       └───────┘ │
├───────────────────────────────────────────────────────────────────────────┤
│ Your move                                              Press 1 2 3         │  dock (held height)
│ [1 ...]                 [2 ...]                 [3 ...]                    │
└───────────────────────────────────────────────────────────────────────────┘
```

- **Spine (52px, one row).** Left: ×, Brief. Centre: the meeting counter. Right: the Win chips (each signal's short name and state; hover or focus shows the buyer's verbatim quote once proven), then Hints and Sound as icon buttons with labels on hover. The pick chip and Team button leave the header (they move to the rail). The `+1` delta sits on the chip that moved.
- **Stage.** The table anchors 24px above the dock (`justify-content: flex-end` with the seats' own spacing), which removes the dead floor band. The rail sits inside the stage's right gutter; the right flank seat moves in by the rail's width only when the rail is open.
- **Dock.** Holds its height (PR 342). Moves, or who has the floor beside Skip, or Continue after a miss.

### 4.2 Layout, 390 × 844

```
┌──────────────────────────────┐
│ × Meeting 1 · Opening  ●○ ⓦ │  spine: counter, Win dots, rail button
│ (faces strip, posture words) │
│ ┌──────────────────────────┐ │
│ │ You: ...                 │ │
│ │ "Buyer line"             │ │
│ │ ── lesson (miss only) ── │ │
│ └──────────────────────────┘ │
│ whisper (one line, cut-in    │  inline, above the moves, only when triggered
│ or artifact only)            │
│ [1] [2] [3] stacked          │
└──────────────────────────────┘
```

The rail is never a column on a phone: a whisper shows as one line above the moves for its beat, and ⓦ opens the ledger and the thread as today's drawer does.

### 4.3 The whisper rail (replaces the Team button and the pick chip)

Purpose: the SE and RVP are in the room with you, without a drawer, and say only what is new.

- **Shape.** A 240px column in the stage's right gutter at ≥1280px, collapsed by default to a one-line ticker (face, name, latest line, truncated). W or a tap expands it to the last three whispers. Under 1280px it is the one inline line above the moves.
- **Header line.** "Your play · Find the volume and who signs" once, at the top. This replaces the fake dropdown; the line is not a control.
- **Triggers (at most one whisper per beat, ≤14 words, authored in `room.json`).**
  1. A cut-in (exists today as `TeamAside`).
  2. An artifact is playable: on a pin turn, Meera's line names the proof chips as hers ("Cost sheet's ready, pin the volume row"), and the chips carry her face. This makes O4 true instead of promising a cost sheet that never comes: meeting 1 copy says what she actually brings (the proof chips); the cost sheet line moves to the meeting where it opens.
  3. The veto holder's slice comes up in a move you hover or pick (see 4.4): Marcus, one line.
- **Never.** No whisper on a miss (the lesson is on the table: say it once), none while the buyer's line is reading, none on two beats in a row from the same person.
- **Hints.** Hints switches only the move-card tags. Coach whispers follow their own triggers (fixes O5).
- **Ledger.** L still opens the deal ledger drawer (stage, money line, signals, thread history), now as a drawer of record, not the team's voice.
- **Data.** Existing `#call-backchannel` messages (`anti-quiz.ts`) feed it; a whisper is a message with `trigger: 'cut_in' | 'artifact' | 'veto'`.
- **Accessibility.** `role="log"`, `aria-live="polite"`, never takes focus.

### 4.4 Room temperature and veto gravity

Purpose: sentiment spreads, and the veto holder is felt when silent, without new colour.

- **Temperature is light.** A value 0 to 2 from `seatPostureFor`: 0 when no seat is Guarded, 1 for one Guarded or Checking out seat, 2 for two or more, or the veto holder Guarded. It sets `data-temp` on the stage; the aura behind the table (the `--dm-*` lamp from PR 307) dims one step per level and the scene saturation drops one step (ATTENTION levels). No tint, no second red: the cooled seat keeps the one red (Round 7, one miss one red).
- **Contagion.** When a seat turns Guarded, one silent seat whose role the move touched reacts once with a listener cue (the existing `listenerCues` in `src/lib/listeners.ts`): "Farah stops writing". Each cue is authored per role family in `room.json` `listener_cues` and never reused within a meeting.
- **Veto gravity.** The veto holder gets one extra cue type: when a move or reply touches their slice (claims, model risk, data residency, budget: the scenario's `veto_reason` keywords), a quiet cue on their seat ("Farah sets her pen down"), at most twice a meeting. The Veto tag stays (Benney 2026-12-15 put Veto and New on the seats); no crimson rim.
- **Motion.** One `MOTION.dur.quick` fade per change; off under reduced motion.
- **Not built.** Relational arcs between seats (lines on the table again), stance bars.

### 4.5 Inline signal highlight (proof earned in their words)

Purpose: a strong move that earns proof feels earned, at the place the proof was said.

- **When.** The reply beat of a move whose outcome binds a buyer turn (`outcome.evidence.turnId`) and lifts a signal to opened or verified.
- **What.** Inside the serif quote, the proof span gets a profit-ink underline (emerald is success only, art direction) that draws in over `MOTION.dur.rise`; on the `state` beat the matching Win chip in the spine fills and the `+1` sits on that chip. The table's "Unlocked · Metrics" row stays as the one text label.
- **The span.** Authored: each elite reply that carries evidence gets `proof_span` (the exact substring, validated by `curriculum:validate` to exist in the reply). Generated rooms fall back to the clause containing the reply's first number, else the whole line is not highlighted (never a guess on a wrong span).
- **Chip hover.** A proven Win chip shows the verbatim quote on hover or focus (one line, `t-small`), which retires the evidence slips under the table (the slip collision class of bug goes with them).
- **At risk.** A verified signal a later move puts at risk shows a caution dot on its chip (the existing `at_risk` state), never a crack effect.
- **Strong move without proof.** Nothing new (Round 11 T3), unless Benney picks otherwise (section 7).

### 4.6 The lesson after a miss

Shipped in PR 342 under the quote. Adapt the audit's diff: the Elite move disclosure opens to two lines, "You said" (muted) and "Elite" (ink), same card, still one tap (E). No auto-open (say it once, the miss already has one red).

### 4.7 The huddle

- Meera once: one bubble that asks, and after a pick the same bubble answers (her question line is replaced, not repeated). The right column holds only the picks.
- The footer divider never clips the picks (the column scrolls inside its own frame if needed).
- Meera's answer names what she brings into this meeting (4.3, trigger 2).

### 4.8 Turn state machine

Our beats (`src/lib/reveal.ts`) already are the audit's states; the mapping and the changes:

| Audit state | Our beat(s) | Timing (`MOTION.beat`) | Change |
| --- | --- | --- | --- |
| HUDDLE | `phase: 'huddle'` | instant | 4.7 |
| BUYER_SPEAKING | `next` (setup line), entrance | 250ms + 55ms/word, cap 1.25s | Dock held, status line, Enter skips (PR 342) |
| AE_DECISION | `ready` | user | Moves unarmed until the pointer moves (PR 342); hover lights the target seat |
| CONSEQUENCE_REACTION | `commit`, `thinking`, `reply`, `state` | 150 to 250ms, 240ms, reading time, settle 250ms or miss hold 420ms | Signal highlight on `reply`, chip fills on `state`; temperature changes on `state` |
| COACHING_PAUSE | `sheet` (miss only) | user | Lesson under the quote (PR 342); diff 4.6 |
| NEXT_TURN | `next` | handoff 180ms | Whisper (if triggered) lands with the setup line, never before it |

Total for a strong move stays about 2.5 to 3s; no new timers (G07).

### 4.9 Keep, kill, merge

| Today | Action | Into |
| --- | --- | --- |
| `flow-bar` + `DealTelemetryRibbon` (two rows) | Merge | One 52px spine (4.1) |
| HUD pick chip with chevron and peek | Kill | Rail header line (4.3) |
| Team button and `TeamAsideDrawer` as the team's voice | Merge | Whisper rail; the drawer stays as the ledger (L) |
| Evidence slips under the table | Kill | Win chip hover with the verbatim quote (4.5) |
| "Unlocked · X" row on the table | Keep | The one text label for a captured signal |
| Listener cues | Upgrade | Contagion and veto gravity (4.4) |
| Huddle second Meera row | Kill | One bubble (4.7) |
| Hints affecting coach messages | Kill | Hints scope to move tags only |
| `TurnHandoffTether`, table you-pill | Killed in PR 342 | |

## 5. Tokens

No new colours. Every state maps to what exists: speaker ink edge and lift (ATTENTION L2/L3), Guarded and Checking out as the posture dot in `leak` (the one red), proven as `profit-ink` underline and filled chip, at risk as the `caution` dot, temperature as aura opacity and saturation steps. Type stays: buyer words `t-stage` serif roman, everything else Geist roles. Rail text `text-small`. Spine height is a named spacing token (`spine`, 52px) added with a reason.

## 6. Build waves and gates

Each wave is one PR, all paths (G17), gates green, merged when `verify` is green.

**Wave 2: one header, one huddle, proof in their words.**
- Stories: spine merge (4.1); pick chip out (rail header lands in Wave 3, so Wave 2 shows the play once in the opening line, which already names it); huddle Meera once and no clip (4.7); Hints scope (O5); `+1` on its chip (O6); stage anchors to the dock (O7); signal highlight with authored `proof_span` on every arc's evidence replies plus the generated fallback (4.5); chip hover quote replaces evidence slips; Elite diff (4.6).
- Gate: new `tests/rubric/room-redesign.test.ts`: one header row in the room; no chevron or peek on a pick chip; one Meera node in the huddle; every `proof_span` is a substring of its reply on every arc (and `curriculum:validate`); no `EvidenceSlips` in the stage; hints prop does not reach the backchannel filter.
- Acceptance: at 1440x900 the gap from pedestal to dock is ≤ 32px; the room shows four focal zones, not five.

**Wave 3: the whisper rail and veto gravity.**
- Stories: rail at ≥1280 and inline line below (4.3), three triggers authored in `room.json` for every scenario family, meeting 1 SE line names what she brings, veto gravity cues from `veto_reason` keywords (4.4).
- Gate additions: ≤ 1 whisper per beat, ≤ 14 words, never on a miss beat, never twice in a row from one person (played on every path in CI, like `dialogue.test.ts`); no whisper repeats the huddle line or the opening line; veto cue ≤ 2 per meeting.

**Wave 4: room temperature trial and geometry.**
- Stories: `data-temp` light steps (4.4), contagion cues, side-seat stem geometry measured by `scripts/viewport-check.cjs`, a pressed state on Prep meeting and Walk in while the route loads (O9, after a perf probe).
- Gate additions: temperature never introduces a colour (`art-direction.test.ts`: no new hex, no tint classes on the stage); one red per miss still holds (`attention.test.ts`); motion off under reduced motion (`motion.test.ts`).
- Trial and kill metric (flywheel bet format): ship behind `?temp=1` for one QA round; kill if a reviewer cannot say who turned Guarded within 2 seconds of the state beat, or if it reads as decoration.

## 7. Decisions for Benney

1. **Direction.** Tactical Boardroom in our ink (recommended), Concept B's HUD without the table, or Concept C's transcript.
2. **Strong moves.** Reinforce only when proof is earned, with the signal highlight (recommended), or add a short "Elite · <tag>" mark on every strong move (reverses Round 11 T3, which came from your "feels like a quiz" brief).
3. **Room temperature.** Light only, no tint (recommended), or a faint tension tint on the table rim (a second red on a miss; reverses G15 and Round 7's one red).
4. **Whisper rail.** Three triggers only (recommended), or a whisper on most beats.
