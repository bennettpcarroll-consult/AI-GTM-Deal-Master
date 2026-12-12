# UX/UI teardown, Round 1: output

Executed 2026-12-12 against `main` at `2063801` (PR 241), from `docs/ux-teardown-r1.md`. The QA site and dealmaster.tech are blocked from the build container, so every capture comes from a local static build of the same commit (`STATIC_EXPORT=1 pnpm build`, `out/` served on localhost). Two drills were played end to end: Foundation Models × Banking, OpenAI seat, **Pillar 01 · Drill 1** (7 beats, three viewports) and **Pillar 02 · Drill 2** (5 beats plus breakout and Catch the line, 1440×900), the same state as the owner's Turn 5 reference. The three reference screenshots were not supplied, so confidence rests on these captures.

Evidence lives in `docs/ux/r1/`: `captures/` (34 key frames + per-state metrics JSON), `prototypes/` (before/after shots), `tools/` (the capture, contrast and shoot scripts). The full pack (~250 frames, both drills) and a screen recording are in the project files under `ux-teardown-r1/`. File names follow `r1_<drill>_<screen>_<beat>_<viewport>.png`.

## A. Executive read

The room is flat for three reasons, and only one of them is styling.

1. **The beats never play.** `src/lib/reveal.ts` already plans a turn as commit → thinking → reply → read → state → next, but `room-session.tsx:426` calls `reveal.skip()` straight after `reveal.start()`. Reply, verdict, floor drop and coach tip all land in the first 60ms (`r1_p1d1_turn1_t60` is identical to the 5s frame). Nothing is sequenced, so nothing reads as cause and effect.
2. **Everything is lit at once.** The Your-move frame has five L2+ elements (ink speaker card, black thought bubble, ink-bordered Meera toast, ink "You" pill, the tray) and 14 shadowed boxes. Ink means speaker, thought, tooltip and action at the same time.
3. **The feedback channels come from different sources.** Verdict word (`room.json`), failure label (`failure_modes.json`), a hard-coded "Too passive" coach line (`anti-quiz.ts`) and a three-string "inner thought" keyed on posture disagree on 71% of weak picks.

## B. Scorecard

Scores 1–5, half points allowed. Squint test is an 8px blur of the 1440×900 capture. "Hot" counts elements at L2 or above in the same frame. Time to first move needs a human test and is left blank.

| Beat | Focal clarity | Next-move clarity | Cause → effect | Feedback coherence | Aliveness (per turn) | Hot elements | Time to first move | After |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Brief · mission → enter | 2.0 | 3.5 | n/a | n/a | 1 (play hover) | 3 (ink play, ink CTA, pre-call note) | n/t | |
| Turn · speak (= your move; no separate beat) | 2.5 | 2.0 | n/a | n/a | | 5 | n/t | |
| Turn · your move | 2.5 | 3.0 | n/a | n/a | | 5 | n/t | |
| Turn · hover / focus / press | 3.0 | 3.0 | n/a | n/a | | 5 | n/a | |
| Consequence · strong move | 2.5 | 4.0 | 2.0 | 3.5 | | 6 | n/a | |
| Consequence · miss | 2.0 | 3.5 | 1.5 | 2.0 | | 7 | n/a | |
| Consequence · last turn | 2.0 | 3.0 | 1.5 | 2.0 | | 7 (3 CTAs) | n/a | |
| Debrief | 4.0 | 3.0 | 3.0 | 2.0 | | 2 | n/a | |
| **Turn total (aliveness)** | | | | | **4** animated or hover responses, **0** sequenced | | | |

How the aliveness count was made: in one turn the screen changes about ten things (quote, speaker, hears pill, verdict, hint, floor value and colour, ledger border, coach text, "New tip" pill, progress), but only four respond with motion (choice hover border, thought `animate-pop-bubble`, Meera nudge 260ms, progress fill), and all of them land in the same frame. Round 1 target is 20 (5×): prototype 1+2 reach 20 sequenced responses (hover raise, focus ring, press, commit, line travel, scene dim, tray rise, pulse, speaker raise, posture word, hears reveal, verdict row, why row, next row, delta chip, delta travel, ledger count, signal light, coach "agrees", CTA focus).

Per-screen type and colour (from `metrics_*.json`):

| Screen | Font sizes | Weights | Families | Colours carrying meaning | Focal vs ambient contrast |
| --- | --- | --- | --- | --- | --- |
| Brief 1440 | 12, 14, 16, 17, 18, 32 | 400, 500 | Geist | ink (selected play + CTA), green (floor, status dots), grey dots | Selected play text **3.26:1** (fails AA); unselected 5.80:1 |
| Room 1440 | 10, 12, 13, 14, 36 | 400, 500 | Geist, Instrument Serif | ink ×4 jobs, green (dots, coach bar, hears good), red (hears bad, ledger border, verdict), grey dots | Quote 17.3:1; "Your move" and "Keys 1–3" 5.6:1 at 12px; hears 4.6:1 at 12px |
| Debrief 1440 | 12, 14, 16, 17, 56, 64 | 400, 500 | Geist | green/red room temperature dots, red/green moves | Headline 17:1 |

## C. Beat map

| Screen · beat | Intended first look | Actual first look (squint) | Competing elements | Player should | What tells them |
| --- | --- | --- | --- | --- | --- |
| Brief · mission | Objective + win condition | Title "Metrics and economic buyer", then the two ink blocks | Four equal face cards, right-rail ledger and pod | Know what winning means | "Signals to win 0/2" in 12px in the right rail |
| Brief · who matters | The 1–2 people the drill tests | Four identical cards | None differ | Know who to work | Nothing |
| Brief · choose play | The play choice and its effect | Selected play (ink block) | CTA ink block | Pick a play | Ink fill; grey-on-ink text reads disabled (3.26:1); "Aligns your pod" is the only consequence copy |
| Brief · enter | CTA | CTA | Selected play | Press Enter | Keycap on the CTA |
| Turn · speak | The line just said | Black thought bubble, then quote | Meera toast (ink border, green bar, shadow), speaker card, "You" pill | Read the line | Serif quote; but the tray is already live |
| Turn · your move | The three choices | Quote, then Meera toast | Thought bubble, speaker card | Pick 1–3 | "YOUR MOVE" 12px slate; "Keys 1–3" 12px slate, `lg` only |
| Turn · commit → reply | The buyer's answer | Everything at once | Verdict, hint, floor chip, coach, "New tip" pill | Watch the reaction | Nothing sequenced: `reveal.skip()` |
| Turn · read | What the buyer heard (the payoff) | Not a beat: 12px pill inside the table | Black thought bubble with stock text | Understand why | "hears" pill, red or green |
| Turn · state | What it cost or won | Not seen: floor chip changes in the top-left corner | Dock, coach toast | Register the loss or gain | Red outline on a 12px chip 560px away from the dock |
| Turn · next | Continue | Continue (ink) | "See elite move", "New tip from Meera" | Press Enter | Keycap |
| Last turn | Drill outcome | "See your debrief" (ink) | Same three CTAs as any turn | Go to debrief | Label changes, nothing else |
| Debrief | Pass/fail and why | "Not yet. 43%" | "Rewind to missed beat" ink CTA | Learn the miss, move on | Moves to sharpen; Trust tile says "Committee aligned" regardless |

## D. Findings

Severity: P0 blocks understanding, P1 hurts engagement, P2 polish. Captures are under `docs/ux/r1/captures/`.

| ID | Screen · beat | Lens | Sev | Evidence | Why it hurts | Fix spec | Effort | Conf |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Room · all | 1 | P1 | **Confirmed.** 14 elements carry a box-shadow on the Your-move frame; table, seats, tray and toast all `stage`/`paper` fills with hairlines (`metrics_p1d1_1440x900.json`) | Shadow is everywhere, so it means nothing; no foreground | Shadow only through `ATTENTION` levels (section E): L1 flat, L2 one shadow, L3 one stronger shadow + ring. Remove ad hoc `shadow-*` from seats, Meera, telemetry | M | high |
| G2 | Room · your move | 2 | P0 | **Confirmed, root cause found.** `room-session.tsx:426` (and `:386` for Catch the line) skip the reveal; t60 frame = t5000 frame (`r1_p1d1_turn1_t60`, `…_t1700`) | No beats, so no choreography is possible | UX-01: stop skipping; drive `data-level` from `reveal.beat` | M | high |
| G3 | Room · all | 9 | P1 | **Confirmed.** Ink fills: "Speaking" badge, thought bubble, "You" pill, Continue, selected play, backchannel count (`r1_p1d1_turn1_yourmove_1440x900`) | Ink can't mean "act here" | UX-06. Ink is player action and selection only (matches PR 241's ink CTA and the "selection is ink" rule) | S | high |
| G4 | Room · HUD | 5 | P2 | **Partly refuted.** HUD is already two clusters (ledger + signals left, backchannel right) since PR 238. Grey vs green status dots carry no stated meaning (`deal-telemetry-ribbon.tsx`) | Dots are noise | No legend (rejected in PR 184). Drop the decorative status dots; keep the signal rings, which already read pending/done | S | med |
| G5 | Room · state | 4 | P0 | **Confirmed.** Floor 100→90→86 swaps text and border colour in place; no delta label anywhere; signals dot fills silently | The biggest consequence is invisible | UX-04 | M | high |
| G6 | Room · your move | 11 | P1 | **Refuted at laptop, confirmed on phone.** 1440: tray bottom 684–759 of 900; 1280: 658–734 of 800. 390×844: third choice bottom 922 (turn 1) and 1000 (turn 3) | Phone players can't see the third option | UX-10 | M | high |
| B1 | Brief · who matters | 1 | P1 | **Confirmed.** Four equal cards (`r1_p1d1_brief_entry_1440x900`); the drill's target-signal beats name two speakers | The player can't tell who to work | UX-09: promote speakers of target-signal beats (from `beat.signal` + speaker in the drill), dim the rest to L0 under "Also at the table" | M | high |
| B2 | Brief · mission | 5 | P1 | **Confirmed.** "Signals to win 0/2" is 12px in the right rail | Win condition is a footnote | UX-09: mission band "Win ○ Metrics ○ Economic buyer · Protect $840k · 100% floor" | S | high |
| B3 | Brief · play | 3, 9 | P0 | **Confirmed.** Selected play text 3.26:1 on ink; only consequence copy is "Aligns your pod" | Reads disabled; choice has no visible stakes | UX-09: selected = 2px ink border + filled keycap, text at full ink; one-line consequence under each play; keys 1–2 | S | high |
| B4 | Room · HUD | 5 | P2 | **Confirmed (moved since the reference).** "Carried in:" lives in a `title` tooltip in `deal-telemetry-ribbon.tsx:158`; the brief now shows "Pod carrying: …" instead | Continuity is invisible | UX-11: show it on the person it concerns (a word in the seat's role line), not a new badge (badges rejected in PR 184) | S | med |
| B5 | Brief · enter | 3 | P2 | **Refuted.** The current build folds the hint into the CTA (keycap on "Enter the room") and keeps one rule line | n/a | None | n/a | high |
| T1 | Room · speak | 6 | P0 | **Confirmed, worse than seen.** The thought bubble is one of three strings keyed on posture (`wide-table-stage.tsx:30–57`): every guarded person "waits for hard proof before committing political capital" | Fake hidden information; breaks the "never generic" dialogue bar | UX-05: the authored "hears" line becomes the thought layer and a beat of its own | S | high |
| T2 | Room · all | 7 | P1 | **Confirmed.** Coach text falls back to "Focus on {skill}—make the buyer quantify the consequence in their own words." unless `beat.whisper` is authored (`anti-quiz.ts`, 264 authored whispers in 11 files) | Generic tip at full weight every beat | UX-07 | S | high |
| T3 | Room · your move | 3 | P1 | **Confirmed.** "YOUR MOVE" and "Keys 1–3" are 12px slate; hover only inks the border; the number badges sit alone on their own line (`r1_p1d1_turn1_hover_1440x900`) | No hot zone | UX-02 | M | high |
| T4 | Room · table | 6 | P2 | **Confirmed.** The 960×440 table is a quote card; 216px (24%) is empty below the tray at 1440×900 | Space without meaning | Keep the table (PRs 237–240 are recent and approved); give it life through the speaker raise and posture word (UX-01/05), not new scenery. Revisit size in Round 2 | n/a | med |
| T5 | Room · seats | 11 | P2 | **Confirmed in code.** `abbreviateRole` maps Chief Risk Officer → "CRO" (`wide-table-stage.tsx`); phone strip shows "CO HP HM CO" (`r1_p1d1_turn1_yourmove_390x844`) | Ambiguous roles | UX-12 | S | high |
| C1 | Consequence · state | 4 | P0 | **Confirmed.** See G5; signal lighting is a 8px dot | Biggest moments, smallest pixels | UX-04 | M | high |
| C2 | Consequence · miss | 7 | P0 | **Confirmed, systemic.** Dock headline = failure label else verdict (`room-session.tsx:1265`); coach says "Too passive…" for **every** weak pick (`anti-quiz.ts` `deriveBackchannelThread`); 933 of 1,319 weak options (71%) carry a non-passive failure mode (132 "defensive") | Three voices disagree | UX-03 + logic ticket L-01 | M | high |
| C3 | Consequence · miss | 7 | P1 | **Confirmed.** "Soft." is `room.json` `verdicts.weak`: it grades the move, not her stance | Owner unclear | Fold into the verdict row; her stance becomes the posture word on her seat | S | high |
| C4 | Consequence · read | 6 | P1 | **Confirmed.** The payoff ("hears") is a 12px pill, the stock thought is the big black bubble | Payoff underplayed | UX-05 | S | high |
| C5 | Last turn | 8 | P1 | **Confirmed.** Turn 5 shows "See elite move", "New tip from Marcus", "See your debrief" (`r1_p2d2_final_consequence_1440x900`) | No climax | UX-08 | S | high |
| C6 | Room · HUD | 5 | P2 | **Confirmed, logic.** Badge = `visibleMessages.length` (`room-session.tsx:979`), and the thread is `slice(-2)`; between beats it drops to 1. `isUnread` is computed and never read | Count lies | Logic ticket L-02 | S | high |
| G7 | Room · all | 2 | P0 | **New.** Root cause behind G2/G5/C1: the reveal machine exists and is gated (`reveal.test.ts`) but unused by the room | The fix is wiring, not invention | UX-01 | M | high |
| G8 | All | 9 | P1 | **New.** Guardrails drifted: `guardrails.json` G02 and AGENTS.md still say the gradient `.btn-lit` is the one action; PR 241 shipped ink `.btn-primary`. G03 names Bricolage + Geist; the room uses Instrument Serif (PR 240) | Agents get contradictory rules | Open question H1 | S | high |
| G9 | Room · all | 10 | P2 | **New.** Room uses `t-micro` 10px uppercase for seat roles, truncated ("MODEL RISK (MR…", "CHIEF PROCURE…") | Unreadable context | UX-12: 12px, sentence case, short role names from the cast registry | S | high |
| B6 | Brief | 1 | P2 | **New.** Pre-call Meera note, pod list and ledger take a full right rail; the field signal card takes 100px of the main column | Mission competes with logistics | UX-09: pod becomes one line; signal moves to the CTA row | S | med |
| T6 | Room · keyboard | 10 | P1 | **New.** First Tab in the room focuses Exit (✕) (`r1_p1d1_turn1_focus_1440x900`); choices have no visible focus ring of their own | Keyboard-first gets a trap first | UX-13 | S | high |
| T7 | Room · phone | 11 | P1 | **New.** "hears" pill overflows the stage card; the dock hint truncates to "Ask for the nu…" (`r1_p1d1_turn3_t1000_390x844`) | The coaching line is the part cut off | UX-10 | S | high |
| T8 | Catch the line | 3 | P2 | **New.** Catch-the-line options reuse the move tray unchanged; the kicker is the only cue (`r1_p2d2_turn4_yourmove_1440x900`) | Mode change unmarked | UX-02 applies; tray label "Catch the line" at L3 | S | med |
| C7 | Debrief | 7 | P1 | **New, logic.** Trust tile sub is hard-coded "Committee aligned" unless walked out (`room-session.tsx:1767`), shown beside 0/2 signals and a Guarded Jisoo (`r1_p1d1_debrief_1440x900`) | Debrief contradicts itself | Logic ticket L-03 | S | high |
| C8 | Debrief | 8 | P1 | **New, decision.** Primary CTA "Rewind to missed beat" replays the missed beat (`room-session.tsx:787`), against the hard rule "a missed move stands" | Rule conflict | Open question H2 | S | high |

## E. Attention system spec

Changes to the brief's starting proposal, with reasons:

- **No new focus accent.** The room is neutral (G15) and the brief bans new colours. The L3 ring is ink, which after G3 means "act here". L2 gets elevation only, no ring.
- **Existing motion tokens, one new one.** `micro` = `MOTION.dur.instant` (100ms), `state` = `MOTION.dur.rise` (240ms), new `scene` = 440ms. Easing is the existing `ease.settle`, which is the curve the brief asked for. No spring: no animation library (G01).
- **Number keys commit at once.** Today 1–3 commit; a select-then-Enter model adds a keystroke. Arrows move focus, Enter commits the focused card.
- **The quote stays L1 on Your move.** The player answers that exact line (`dialogue-style.md`), so it never dims.
- **Deltas are on existing meters only.** "−4% floor" and "Criteria verified" label the ledger and signals that already exist; no points (G07).

```ts
// src/lib/tokens.ts (proposal). Extends MOTION; nothing else may hold these values.
export const ATTENTION = {
  levels: {
    0: { opacity: 0.45, saturate: 0.35, shadow: 'none', scale: 1 },          // ambient
    1: { opacity: 1, saturate: 1, shadow: 'none', scale: 1 },                // context
    2: { opacity: 1, saturate: 1, shadow: 'lift', scale: 1.02 },             // active
    3: { opacity: 1, saturate: 1, shadow: 'focus', scale: 1, ring: 'ink', pulse: { cycles: 2, ms: 700 } } // act now
  },
  budget: { l3: 1, l2: 2 },
  shadow: {
    lift: '0 1px 2px rgb(14 17 22 / 0.06), 0 8px 24px rgb(14 17 22 / 0.10)',
    focus: '0 2px 4px rgb(14 17 22 / 0.08), 0 16px 40px rgb(14 17 22 / 0.16)'
  }
} as const;

export const COLOR_JOBS = {
  act: 'ink',          // choice keycaps, focus ring, primary CTA, the You seat, selection
  gain: 'profit',      // a signal verified or opened, a good outcome
  cost: 'leak',        // floor lost, a misstep
  caution: 'caution',  // a person cooling, a risk building
  context: 'slate'     // everything else; speaker badge and thought move here
} as const;

// MOTION additions
//   dur.scene: 440   // beat transitions, tray rise, line travel, delta travel
//   micro = dur.instant (100), state = dur.rise (240), ease = ease.settle

// Beat state machine: the existing REVEAL_BEATS plus the brief's beats. One table, read by every room surface.
export const BEAT_ATTENTION = {
  // brief
  'brief.mission': { mission: 3, who: 1, play: 1, cta: 1 },
  'brief.play':    { mission: 1, who: 1, play: 2, cta: 2 },
  'brief.enter':   { mission: 1, who: 0, play: 1, cta: 3 },
  // turn (src/lib/reveal.ts REVEAL_BEATS)
  commit:   { tray: 2, scene: 0, quote: 1, speaker: 0, hears: 0, dock: 0, hud: 1, coach: 0 },
  thinking: { tray: 0, scene: 1, quote: 1, speaker: 2, hears: 0, dock: 0, hud: 1, coach: 0 },
  reply:    { tray: 0, scene: 1, quote: 2, speaker: 2, hears: 0, dock: 0, hud: 1, coach: 0 },
  read:     { tray: 0, scene: 0, quote: 1, speaker: 2, hears: 3, dock: 0, hud: 1, coach: 0 },
  state:    { tray: 0, scene: 0, quote: 1, speaker: 1, hears: 1, dock: 3, hud: 2, coach: 0 },
  sheet:    { tray: 0, scene: 0, quote: 1, speaker: 1, hears: 1, dock: 3, hud: 1, coach: 0 },
  next:     { tray: 1, scene: 1, quote: 2, speaker: 2, hears: 0, dock: 0, hud: 1, coach: 1 },
  ready:    { tray: 3, scene: 0, quote: 1, speaker: 0, hears: 0, dock: 0, hud: 1, coach: 0 } // = Your move
} as const;
// coach rises to 2 only when it has a beat-specific whisper or agrees with this pick's failure mode (UX-07).
```

Reduced motion: levels still apply (opacity, ring, shadow); scale, travel and pulse drop; the L3 ring is static; deltas appear in place and the ledger shows the new value at once. The existing `reduced` path in `useReveal` already halves dwells and keeps order.

Screen readers: `RevealAnnouncer` already speaks reply, read and state. Add the delta to the `state` line ("Floor down 4, to 82 percent." / "Decision criteria verified, 1 of 2").

## F. Build tickets

Ordered by impact ÷ effort. Every ticket applies to every path in `allPaths` (G17) and uses only `ATTENTION`, `COLOR_JOBS` and `MOTION`.

### UX-01: Play the beats the reveal already plans
Findings: G7, G2, G5
Files likely touched: `src/components/room-session.tsx`, `src/components/reveal/use-reveal.ts`, `src/lib/tokens.ts`, `src/app/globals.css`, `tests/rubric/reveal.test.ts`
Spec: Remove the `reveal.skip()` calls after `reveal.start()` (`room-session.tsx:386, 426`). Expose `reveal.beat` on the room root as `data-beat` and set `data-level` on tray, scene, quote, speaker, hears, dock, HUD and coach from `BEAT_ATTENTION`. CSS maps `[data-level]` to `ATTENTION.levels`. Skip (Enter/Space, three skips → brisk) keeps working; a turn stays under `MOTION.beat.cap` (3,500ms).
Acceptance criteria:
- Given a pick, then reply, read and state arrive in that order at the planned offsets, and `r1_turn1_t60` differs from `r1_turn1_t1700`.
- Given Enter during the reveal, then it lands on the next stop exactly as `skipLandsOn` says.
- Given reduced motion, then the order holds, dwells halve, nothing scales or travels.
Visual check: recapture `r1_p1d1_turn1_t60/t450/t1000_1440x900.png`; three different frames.
Out of scope: dwell values, scoring.

### UX-02: Spotlight the Your-move beat
Findings: T3, G2, G3, T8
Files likely touched: `src/components/room-session.tsx` (move tray), `src/app/globals.css` (`.choice`, `.keycap`)
Spec: On `ready`, scene and seats drop to L0, the quote stays L1, the tray rises 16px → 0 over `dur.scene` and takes L3 (ink ring, `focus` shadow, 2 × 700ms pulse, then static). Tray label at 13px ink: "Your move" (or "Catch the line") with "Press 1 2 3" keycaps beside it on every width that has a keyboard. Choice states: hover lifts 2px + `lift` shadow + keycap inks; focus 2px ink outline, offset 3px; press `choreo.press`; committed 2px ink border + filled keycap, others fade and drop 8px; the chosen line travels to the You seat over `dur.scene`. Keycap sits inline left of the text, not on its own row.
Acceptance criteria:
- Given the line has finished, when Your move starts, then the tray is the only L3 element and at most two are L2.
- Given reduced motion, then the tray shows a static ring and nothing scales or travels.
- Given keyboard only, keys 1–3 commit, arrows move focus, Enter commits the focused card, and focus is visible.
Visual check: `r1_turn1_yourmove_1440x900.png` and `_390x844.png`: the tray is the only lit element (compare `docs/ux/r1/prototypes/p1_after_yourmove_1440x900.png`).
Out of scope: choice copy or scoring.

### UX-03: One feedback stack
Findings: C2, C3, T2
Files likely touched: `src/components/room-session.tsx` (dock, `ReactionCard`), `src/lib/anti-quiz.ts`, `curriculum/failure_modes.json` (via L-01)
Spec: The dock on a miss is three rows from one source, the picked option: verdict = failure label ("Generic value claim") with the delta chip; why = the failure `lesson`; next = the beat's ask (today's hint line). On a strong move: verdict = signal result ("Criteria opened"), why = what the buyer gave, next = the follow-up. The verdict word ("Soft.") folds into the verdict row as its tone; her stance moves to the posture word on her seat. The coach never contradicts: it says nothing, or "agrees" (L-01).
Acceptance criteria:
- Given any weak or trap pick on any path, the dock, coach and hears line never name different failure modes (new check in `qa-themes.test.ts` or `live-deal.test.ts`).
- Given a miss, then rows appear verdict → why → next, one `beat.stagger` apart.
Visual check: `r1_p2d2_final_consequence_1440x900.png` vs `prototypes/p2_after_miss_1440x900.png`.
Out of scope: rewriting lessons.

### UX-04: The delta appears at the eye, then lands on the meter
Findings: C1, G5
Files likely touched: `src/components/room-session.tsx`, `src/components/reveal/deal-telemetry-ribbon.tsx`, `src/components/reveal/thinking-bubble.tsx` (`RevealAnnouncer`)
Spec: On `state`, a delta chip appears in the verdict row: cost "−4% floor" (`leak` soft), gain "Criteria verified" / "Metrics opened" (`profit` soft). After 300ms a copy travels to its HUD chip over `dur.scene` (transform only); on landing the floor counts down one step per `beat.stagger` and the chip holds a `leak` border for one beat; a verified signal ring fills `profit` and scales 1.25 once. Values come from `deriveLiveFloorPct` and `deriveSignalLedgerStatuses` (weak −4, trap −10, ×1.5 on Hostile Board, Hold-the-Line concession; signals only from bound buyer turns), never recomputed in the UI.
Acceptance criteria:
- Given a trap, then "−10% floor" appears within 300px of the verdict and the ledger reads the new value after landing.
- Given reduced motion, the chip shows in place and the ledger updates at once.
- Given a screen reader, the state announcement includes the delta.
Visual check: `prototypes/p2_after_miss_1440x900.png`, `p2_after_strong_1440x900.png`.
Out of scope: the floor formula.

### UX-05: The thought layer is the authored "hears" line
Findings: T1, C4, G3
Files likely touched: `src/components/reveal/wide-table-stage.tsx`, `src/components/reveal/thinking-bubble.tsx`
Spec: Delete the three posture strings in `postureMeta`. On `read`, the authored hears line ("Their benchmark, not our target.") rises under the quote as its own layer: label "{First name} hears", Instrument Serif italic at `t-heading` size, `charcoal` on `warm` paper, L3 for `beat.reflect`, then L1. No black bubble, no red/green pill fill: the verdict row carries the tone. Where no hears line exists the layer stays empty.
Acceptance criteria:
- Given any path, no thought text is shared between two people in one meeting (extend `dialogue.test.ts`).
- Given the read beat, the hears layer is the only L3.
Visual check: `prototypes/p2_after_read_1440x900.png`.
Out of scope: writing new hears lines.

### UX-06: Ink means act
Findings: G3
Files likely touched: `src/components/reveal/wide-table-stage.tsx`, `src/components/reveal/role-portrait.tsx`, `src/components/reveal/team-aside.tsx`, `src/app/globals.css`, `tests/rubric/ux-audit.test.ts`
Spec: Speaking badge becomes elevation (L2) plus the posture word; no badge. Tooltips and the backchannel count move to `charcoal` text on `paper` with a hairline. Ink stays on choice keycaps, the focus ring, the primary CTA, the You seat and selection.
Acceptance criteria: a gate lists ink fills in the room and allows only those five jobs.
Visual check: `r1_turn1_yourmove_1440x900.png`: ink appears only on the You seat and tray.
Out of scope: CTA colour itself (see H1).

### UX-07: The coach speaks only when it has something specific
Findings: T2, C6
Files likely touched: `src/components/reveal/team-aside.tsx`, `src/lib/anti-quiz.ts`, `src/components/room-session.tsx`
Spec: The coach card opens (L2, `dur.nudge`) only when the beat has an authored `whisper`, a cut-in alert, deal debt, or a pick reaction that agrees with the failure mode (L-01). Otherwise it is a collapsed pill "Meera · quiet" / "Meera · 1 new" (real unread count, L-02). The generic "Focus on {skill}…" fallback is removed.
Acceptance criteria: on a beat without a whisper, no coach card is open; the pill count equals unread messages.
Visual check: `prototypes/p1_after_yourmove_1440x900.png`.
Out of scope: writing more whispers.

### UX-08: One CTA at the climax, and a drill-complete moment
Findings: C5
Files likely touched: `src/components/room-session.tsx`
Spec: The dock holds one primary (`Continue` / `See your debrief`, Enter). "See elite move" becomes a quiet "Elite move" with key E. The "New tip from …" pill goes (the stack already carries the coach). On the last beat the dock gains a left-divided block "Drill complete · 1/2 signals · 86% floor" that rises with the dock; the progress bar fills to the end on the same beat.
Acceptance criteria: at most one ink button in the dock on every beat; the last beat shows the outcome block before the CTA takes focus.
Visual check: `prototypes/p2_after_lastturn_1440x900.png`.
Out of scope: the debrief screen.

### UX-09: Brief as four beats (mission, who matters, play, enter)
Findings: B1, B2, B3, B6
Files likely touched: `src/components/room-session.tsx` (brief phase), `src/components/reveal/pre-call-play-selector.tsx`, `src/components/reveal/deal-pod-card.tsx`, `src/components/reveal/deal-sheet.tsx`, `src/lib/account-pod.ts`
Spec: Mission band: kicker, title, "Win" + dashed signal chips, "Protect" + ACV and floor; the rule ("Every move stands · 75% to pass") right-aligned in `t-small`. Who matters: speakers of this drill's target-signal beats as two raised cards with the signal they hold; the rest under "Also at the table" at L0; account intel folds into "Account". Play: cards with keycaps 1–2, selected = 2px ink border + filled keycap, text at full ink, one ≤8-word consequence line per play (new `then` on `PreCallPlay`, written once per play, not per path). Pod becomes one line. Field signal moves into the CTA row. One CTA at L3.
Acceptance criteria: selected play text ≥ 4.5:1; one ink button; at 1440×900 the CTA is above the fold.
Visual check: `prototypes/p3_after_1440x900.png`, `p3_after_390x844.png`.
Out of scope: field signal planner, pod allocation.

### UX-10: Phone room holds the fold
Findings: G6, T7
Files likely touched: `src/components/room-session.tsx`, `src/components/reveal/table-strip.tsx`, `src/app/globals.css`, `scripts/phone-check.cjs`
Spec: At ≤ `sm`, on `ready` the tray docks as a bottom sheet with all choices visible (choice padding 12px, 8px gap), the coach collapses to its pill, the stage shrinks to the quote and speaker. Hears line wraps inside the stage. The dock hint never truncates: it wraps to two lines.
Acceptance criteria: at 390×844 and 375×667, the last choice's bottom ≤ viewport height on every beat of `p1d1`; `phone-check.cjs` asserts it.
Visual check: `r1_p1d1_turn3_yourmove_390x844.png`.
Out of scope: desktop layout.

### UX-11: Carried-in context sits on the person
Findings: B4
Files likely touched: `src/components/reveal/wide-table-stage.tsx`, `src/components/reveal/deal-telemetry-ribbon.tsx`
Spec: Remove the `title` tooltip. The carried quote's speaker shows "Champion · carried in" as their role line on the seat and in the brief's who-matters card; the quote opens on hover/focus of that seat. No new badge component.
Acceptance criteria: carried-in state is visible without hover; screen readers read it with the seat name.
Visual check: Pillar 02 room with a carried quote.
Out of scope: carry logic.

### UX-12: Readable role names
Findings: T5, G9
Files likely touched: `src/components/reveal/wide-table-stage.tsx` (`abbreviateRole`), `src/components/reveal/table-strip.tsx`, `src/data/cast/cast-registry.ts` (short role)
Spec: Seat role at `t-label` 12px sentence case, never `t-micro` uppercase; short names from the cast registry ("Risk", "Model risk", "Procurement"), never "CRO" for Chief Risk Officer; phone strip shows first names, not initials.
Acceptance criteria: no seat label is truncated at 1280×800; no two seats in a room share a label.
Visual check: `r1_p1d1_turn1_yourmove_1280x800.png`, `_390x844.png`.
Out of scope: cast changes.

### UX-13: Keyboard order starts at the hot element
Findings: T6
Files likely touched: `src/components/room-session.tsx`, room top bar in `src/components/room-session.tsx`
Spec: On each beat that waits for the player, focus moves to the L3 element (first choice, or the CTA) with `preventScroll`. Exit stays reachable by Esc and later in the tab order. Every L3 element shows its key hint.
Acceptance criteria: first Tab on Your move never lands on Exit; Esc still asks before leaving.
Visual check: `r1_p1d1_turn1_focus_1440x900.png`.
Out of scope: shortcut map.

### UX-14: Attention gate and dev overlay
Findings: G1 (system), all
Files likely touched: `src/lib/tokens.ts`, `tests/rubric/attention.test.ts` (new, plus a row in AGENTS.md), `src/components/room-session.tsx`
Spec: `attention.test.ts` asserts every beat in `BEAT_ATTENTION` has ≤ 1 L3 and ≤ 2 L2, every `REVEAL_BEATS` entry has a row, and room components read levels only from it (no ad hoc shadow or opacity in room files). A dev-only overlay (key `.` with `?preview=1`) labels each element with its level and flags a budget breach.
Acceptance criteria: the gate fails on a third L2 in any beat.
Visual check: overlay screenshot of each beat.
Out of scope: hub screens.

### Logic tickets (separate; no UX ticket changes game logic)

| ID | Finding | Change | Needs |
| --- | --- | --- | --- |
| L-01 | C2 | The coach's pick reaction reads the picked option's failure mode (a ≤ 12-word `coach` line per entry in `failure_modes.json`, 30-odd entries) instead of the hard-coded "Too passive" | Content, gate in `qa-themes.test.ts` |
| L-02 | C6 | Backchannel badge counts `isUnread` messages and clears on open; history not capped at 2 for the count | Code |
| L-03 | C7 | Debrief Trust sub derives from postures (e.g. "1 guarded") instead of "Committee aligned" | Code |
| L-04 | C8 | "Rewind to missed beat" vs the never-repeat rule | Benney's call (H2) |

## G. Prototypes

Throwaway single-file HTML; open from a repo checkout so portraits resolve (`../../../public/avatars/`). Each has a Before/After switch, `?beat=` to freeze a beat and `?rm=1` for reduced motion. Portraits and seat tags are placeholders, not cast-registry lookups.

| # | Prototype | Before / after |
| --- | --- | --- |
| 1 | `docs/ux/prototypes/p1-your-move.html` (speak → think → your move → committed; keys 1–3, arrows, hover/focus/press/committed) | `docs/ux/r1/p1_yourmove_before-after.png`; frames in `docs/ux/r1/prototypes/p1_*` (incl. 390×844, reduced motion) |
| 2 | `docs/ux/prototypes/p2-consequence.html` (reply → read → state; delta travels to the ledger and counts; strong-move and last-turn variants) | `docs/ux/r1/p2_consequence_before-after.png`; frames `p2_*` |
| 3 | `docs/ux/prototypes/p3-brief.html` (mission band, two promoted people, play cards with consequence, one CTA) | `docs/ux/r1/p3_brief_before-after.png`; frames `p3_*` |

Benchmarks for the top five problems (Pass 4):

| Problem | Benchmark | Mechanic to borrow | Where |
| --- | --- | --- | --- |
| Beats land at once (G7) | Ace Attorney | Hold on the line, then the reaction, then the consequence, each its own beat | UX-01 |
| No hot zone on Your move (T3) | Reigns | One decision on screen; everything else recedes | UX-02 |
| Channels disagree (C2) | Duolingo | One verdict at the point of answer: verdict, why, fix | UX-03 |
| Silent meters (C1) | Reigns | The meter that moves visibly reacts on every choice | UX-04 |
| Fake inner thought (T1) | Disco Elysium | Inner voice as its own layer, revealed after the line, never stock | UX-05 |

## H. Open questions

1. **Which rule is the CTA rule now?** PR 241 made primary actions ink; `guardrails.json` G02, AGENTS.md and HANDOFF "Decisions" still say gradient `.btn-lit` and reject ink CTAs. Default: ink stays (it fits "ink = act"); update G02, G03 (Instrument Serif in the room) and AGENTS.md in the first build PR.
2. **Keep "Rewind to missed beat"?** It replays a missed question, which the hard rule forbids. Default: remove it; "Try again" (new attempt, rotated options) stays.
3. **Who writes the play consequence lines and coach lines (UX-09, L-01)?** About 40 short lines in total. Default: Claude drafts them in the JSON, Benney reviews in the PR.
4. **Does the table shrink?** At 1440×900 a quarter of the screen sits empty under the tray. Default: keep the PR 240 table for Round 1; measure again after UX-01/02.
5. **Sprint cut.** Default: UX-01, 02, 03 (+L-01), 04, 05, 06, 08, 09; then 07, 10, 12, 13, 14 next.

## I. Reconciliation with the second analysis (Antigravity, 2026-12-12) and the merged plan

The second report ran the same prompt on Mistral × Banking, Pillar 02 · Drill 2. Each of its findings was checked against `main` at `2063801`.

### Adopted (verified, and missed here)

| Its ID | Finding | Evidence here | Becomes |
| --- | --- | --- | --- |
| C7 | The ribbon counts **opened** signals as won, then the debrief fails the drill | `deal-telemetry-ribbon.tsx:48` and `:105` treat `opened` like `verified`; the grader passes only on 4 bars | W1-03 |
| G6 (brief) | Brief CTA below the fold at 1280×800 | `metrics_p1d1_1280x800.json`: brief `scrollHeight` 869 > 800 | W3-01 |
| T7 | Catch the line adds a turn inside a "5 of 5" bar | `p2d2` played 6 picks inside 5 segments | W1-05 |
| T7 | Unseated guests use a portrait outside the cast | `assignmentForRole` falls back to `avatarIndex` (`cast-01..12`), outside `PORTRAIT_MANIFEST` (`cast-13+`). The 403 it reports did not reproduce locally (file is tracked); the parity break is real | W1-06 |
| B6 | The delegated asset doesn't reach Meera's note | `r1_p2d2_brief_after_breakout_1440x900`: chip "Pod carrying: Self-Hosted Model Risk Brief" beside Meera's "I've prepped the ROI & payback math" (the other asset) | W1-07 |
| C8 | Debrief committee and temperature rows unlabelled | `r1_p1d1_debrief_1440x900` | W3-05 |

### Agreed (both reports found it)

G1, G2, G3, G5/C1, T1/C4, T2, T3, B1, B2, B3, C2, C3, C5, C6, T5. Its C6 trace (`slice(-2)`) matches section D.

### Rejected or corrected, with reasons

| Its proposal | Why not | Instead |
| --- | --- | --- |
| A new `useBeat()` 7-beat state machine | `src/lib/reveal.ts` already plans these beats and is gated by `reveal.test.ts`; the room skips it (`room-session.tsx:386, 426`). A second machine is a parallel system (AGENTS "never do this") and misses the root cause | Play the existing plan; map levels per `REVEAL_BEATS` (W1-01) |
| L2 ring in `#12806B`, selected play in `scale` soft, thoughts on `#F4FBF8` teal | `#12806B` is the Scale pillar's ink: identity only, and the room is neutral (G15). `#F4FBF8` and `#FEF3C7` are not tokens | L2 = elevation only, L3 = ink ring; thought layer on `warmPaper`; caution uses the existing `COLOR.caution` |
| Hover legend on the HUD | Legends were rejected in PR 184 | Count verified only and let the ring state carry meaning; screen-reader text says it |
| Stance glyphs per seat; emerald "Carried in" badge | StanceBadge and extra badges were rejected (PRs 184, 212) | Posture already exists per person (`postureFor`): show it as the seat's live state (opportunity below); carried-in as a role-line word |
| Shrink the table 304 → 256px | Changes the PR 240 layout before the beats play | Re-measure after Wave 2 |
| Keep "Rewind to missed beat" above the fold | It replays a missed question, against the never-repeat rule | Benney's call (H2); not built |
| `3a / 3b of 5` label | Adds a code-like label | The bar counts the turns it plays (W1-05) |

### Opportunities neither report caught

1. **The room already knows who is leaning in.** `postureFor` and `RoomState.cold` track every person's stance each turn, but silent seats only show a grey or red dot. Show posture as the seat's live state, change it on the `state` beat, and T4 ("who's leaning in") is solved with no new data or glyph.
2. **The climax should move the forecast.** The forecast (Pipeline → Best case → Commit) is the product's approved performance meter, and it only appears on the debrief. The drill-complete block on the last beat shows the stage before and after, so the deal visibly moves at the moment it moves.
3. **Sound per beat.** `sound.ts` already has the tick, the low note and the deal bell. With the beats playing, each cue lands on its own beat (`reveal.soundAt`) instead of all at once.

### Merged plan (Benney approved building on 2026-12-12)

**Wave 1: system and truth (one PR)**
- W1-01 Play the reveal beats (UX-01) and add `ATTENTION` / `BEAT_ATTENTION` tokens with the attention gate (UX-14, gate only).
- W1-02 Ink means act (UX-06).
- W1-03 Ribbon counts verified only; opened shows as an open ring (its C7).
- W1-04 Coach reactions never contradict the move: no generic "Too passive" (L-01, UX-07 core).
- W1-05 The progress bar counts the turns actually played (its T7).
- W1-06 Unseated guests draw from the cast manifest (its T7).
- W1-07 Meera's pre-call note follows the delegated asset (its B6).
- W1-08 Real unread count (L-02) and debrief trust line from postures (L-03).

**Wave 2: the turn (one PR)**: UX-02 Your-move spotlight, UX-04 delta at the eye, UX-05 hears layer, UX-03 one feedback stack, UX-08 climax with the forecast move, posture as live seat state.

**Wave 3: brief, phone, debrief (one PR)**: UX-09 brief beats (above the fold at 1280×800), UX-10 phone fold, UX-11 carried-in, UX-12 role names, UX-13 keyboard order, debrief rows (its C8).

Not built without Benney: removing "Rewind to missed beat" (H2), table size, the CTA rule docs (H1).
