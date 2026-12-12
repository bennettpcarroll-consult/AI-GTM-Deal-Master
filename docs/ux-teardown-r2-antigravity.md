# DealMaster UX/UI Teardown, Round 2: Bring the Room to Life — Complete Claude Code Handoff (Antigravity)

- **Reviewer:** Google Antigravity (independent read; did not see Claude's sealed read)
- **Date:** 2026-12-12
- **Target Commit:** `main` @ `03e7f4f` (`docs(ux): Round 2 teardown prompt (alive, real, useful) and capture script (#246)`, post-Round 1 PRs #242–#246)
- **Prompt Spec:** `docs/ux-teardown-r2.md` (Section 7 contract strictly preserved; ID series continues from Round 1 `G9`, `B6`, `T8`, `C8`, `UX-14`, `L-04` → `G10+`, `B7+`, `T9+`, `C9+`, `UX-15+`, `L-05+`)
- **Production Code Touched:** None (`git status` clean on `main` @ `03e7f4f`). Throwaway Pass 7 prototypes saved as standalone HTML artifacts.
- **Test Harness & Scenario:** Because external QA origins are unreachable inside the sandboxed VM, a clean static export (`STATIC_EXPORT=1 pnpm build`, `50/50` routes in `out/`) was served locally and played end-to-end via live headless browser across **`1440×900`**, **`1280×800`**, and **`390×844`** on **Foundation Models → OpenAI seat → Banking & FSI → `/room/1/drill-1/` (Pillar 01 · Drill 1, full 7-turn playthrough + Debrief)**, paired with line-by-line inspection of `src/components/room-session.tsx`, `src/components/reveal/*`, `src/lib/reveal.ts`, `src/lib/tokens.ts`, `src/components/sound.ts`, and `src/app/globals.css`.

---

## A. Executive read

Round 1 made the room readable, but three root causes still keep it feeling like a clean quiz instead of a live enterprise AI buying room:

1. **The turn breaks dialogue continuity.** On commit, `room-session.tsx` swaps the table straight into *next* turn's buyer prompt—flashing a 500ms spoiler—while the player's own spoken line never lands, `Continue` appears before beats settle, and silent committee seats stay frozen statues.
2. **Real 2026 AI deal artifacts are hidden or ephemeral.** The `1031×304px` table wipes blank after every quote, time never moves on a "twenty-minute" call, and an existing interactive `DealTableBoard` (`Data Plane / Model Patching / P1 Ops`) is accidentally hidden on desktop via `lg:hidden`.
3. **The debrief ends like a school grade, not a deal moving.** It opens on `86%`, keeps the move timeline inert, drops the computed `whoIsNext` handoff, and hands the seller nothing copyable for Monday morning.

*(146 words)*

---

## B. Scorecard

### 1. Round 1 Re-Score (Pass 1 — `After` filled against `03e7f4f`)

Scores 1–5 (half points allowed). `After` reflects live Pass 0 measurements on `03e7f4f` (Pillar 01 · Drill 1).

| Beat | Focal clarity | Next-move clarity | Cause → effect | Feedback coherence | Aliveness (per turn) | Hot elements | Time to first move | After (`03e7f4f`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Brief · mission → enter | 2.0 | 3.5 | n/a | n/a | 1 (play hover) | 3 (ink play, ink CTA, pre-call note) | n/t | **3.5** (fits `1280×800` at `bottomY = 678.9px`, selected play `2px` ink border, field signal in CTA row; *partly landed*: all 4 seats still identical `235×96px`, mobile `390×844` `Enter the room` clips `12.4px` past `844px` fold) |
| Turn · speak (= your move; no separate beat) | 2.5 | 2.0 | n/a | n/a | | 5 | n/t | **3.5** (tray spotlight works; *partly landed*: Meera backchannel card opens on Turn 1 and overlaps `[data-table-surface]` by `247.1×122.9px` + covers lower half of Malcolm's seat) |
| Turn · your move | 2.5 | 3.0 | n/a | n/a | | 5 | n/t | **4.0** (tray is clear L3 with inline keycaps; `390×844` last choice bottom `677.2px ≤ 844px`; minor L2/ink leak from hardcoded `shadow-float` on active speaker & `bg-ink` unread pill) |
| Turn · hover / focus / press | 3.0 | 3.0 | n/a | n/a | | 5 | n/a | **4.0** (visible focus ring, hover lift, first-Tab fixed off Exit) |
| Consequence · strong move | 2.5 | 4.0 | 2.0 | 3.5 | | 6 | n/a | **3.5** (beats now play, `[data-hears]` warm-paper serif lands; *regression/gap*: Turn 2 prompt flashes as spoiler during `0–720ms` commit/thinking, `Continue` appears prematurely at `t=0ms`) |
| Consequence · miss | 2.0 | 3.5 | 1.5 | 2.0 | | 7 | n/a | **4.0** (one feedback stack in `ReactionCard`, `-4% floor` delta chip + `animate-guarded-shake` on ledger, authored `hears` replaces stock thoughts) |
| Consequence · last turn | 2.0 | 3.0 | 1.5 | 2.0 | | 7 (3 CTAs) | n/a | **4.0** (single primary CTA + `[data-drill-complete]` climax block; static `Forecast: Pipeline` when unchanged) |
| Debrief | 4.0 | 3.0 | 3.0 | 2.0 | | 2 | n/a | **4.0** (honest `No one guarded` trust derivation, verified-only ribbon count, `Rewind` removed on drills, labelled committee rows) |
| **Turn total (aliveness)** | | | | | **4** animated, **0** sequenced | | | **11 sequenced responses** (up from 4/0; still 9 short of Round 1's 20 target and missing seller line, thinking breath, ensemble reactions, and table artifacts) |

#### Round 1 Ticket-by-Ticket Verification (`03e7f4f`)

| Round 1 ID | Status on `03e7f4f` | Exact Observed Verification |
| --- | --- | --- |
| `UX-01` | **Landed** | `reveal.skip()` removed after `reveal.start()`; `use-reveal.ts` steps `commit → thinking → reply → read → state`. |
| `UX-02` | **Landed** | Your-move tray is sole L3 with inline keycaps `1 2 3` and hover/focus lift. |
| `UX-03` | **Landed** | `ReactionCard` renders single unified feedback stack (verdict, why, next) aligned with failure mode. |
| `UX-04` | **Landed** | Delta chip (`-4% floor` / signal verified) renders at dock + ledger runs `animate-guarded-shake`. |
| `UX-05` | **Landed** | `[data-hears]` renders authored `hears` in warm-paper (`COLOR.warmPaper`) Instrument Serif italic; stock posture thoughts deleted. |
| `UX-06` | **Partly landed** | Ink removed from most chrome, **but** `deal-telemetry-ribbon.tsx:172` still uses `bg-ink text-paper` on `#call-backchannel` unread count pill, `wide-table-stage.tsx:261` hardcodes `shadow-float` on active speaker `<button>`, and `team-aside.tsx:100,114` hardcodes `shadow-lift` and pillar colour `ring-scale/40` inside the neutral room. |
| `UX-07` | **Partly landed** | Generic `"Focus on {skill}…"` fallback removed, **but** `[data-backchannel-nudge]` (`356×157px`) still opens on Turn 1 and physically overlaps `[data-table-surface]` (`247.1×122.9px` at 1440; `233.9×122.9px` at 1280) and covers the bottom half of Malcolm's seat (`x=1233, y=309`). |
| `UX-08` | **Landed** | Single primary CTA + `[data-drill-complete]` climax block on final turn (minor polish: prints static `Forecast: Pipeline` when stage doesn't change). |
| `UX-09` | **Partly landed** | Brief fits `1280×800` (`bottomY = 678.9px`), field signal sits in CTA row, selected play has `2px` ink border, **but** all 4 seats in `TableStrip` are still identical equal-weight `235×96px` cards (none promoted), and mobile `390×844` `Enter the room` sits at `y=800.4..856.4px` (`12.4px` below fold). |
| `UX-10` | **Landed** | Phone `390×844` Turn 1 last choice bottom measured at `677.2px ≤ 844px` — holds fold cleanly. |
| `UX-11` | **Landed** | Carried-in tooltip removed from HUD; `· carried in` renders on the person's seat (`wide-table-stage.tsx:272`). |
| `UX-12` | **Partly landed** | Readable seat roles landed (`Credit`, `AI platform`, `Model risk`, `Procurement` + mobile first names), **but** `wide-table-stage.tsx:430` still uses `t-micro` (`10px`) uppercase eyebrow on the tabletop. |
| `UX-13` | **Landed** | First Tab in room lands on hot element, never Exit. |
| `UX-14` | **Landed** | `ATTENTION` / `BEAT_ATTENTION` in `src/lib/tokens.ts` + `tests/rubric/attention.test.ts` gate active (needs static guards for `shadow-float`, `shadow-lift`, `ring-scale`, `bg-ink` unread pill). |
| `L-01`–`L-04` | **Landed** | Aligned coach failure-mode text (`L-01`), real `seenMessageIds` unread filter (`L-02`), Debrief `No one guarded` trust derivation (`L-03`), `Rewind to missed beat` removed on drills (`L-04`). |

---

### 2. Round 2 Scorecard (Pass 2 Baseline filled; `After` left empty for Round 2 build)

Scores 1–5 (half points allowed). "Hot elements" counts concurrent `L2+` surfaces (`budget: ≤ 1 L3, ≤ 2 L2`).

| Beat | Alive (Baseline) | Real (Baseline) | Useful (Baseline) | Focal clarity (Baseline) | Cause → effect (Baseline) | Hot elements (Baseline) | After |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Brief · mission → enter | 2.5 | 3.0 | 3.0 | 3.5 | n/a | 2 (play L2, CTA L3) | |
| Turn · your move | 2.5 | 2.5 | 3.0 | 3.5 | n/a | 3 (tray L3, active speaker `shadow-float` L2, overlapping Meera card L2) | |
| Turn · commit → thinking | 1.0 | 1.0 | 1.5 | 1.5 | 1.0 | 2 (premature `Continue` L3 + flashed Turn 2 spoiler) | |
| Turn · buyer reply | 3.0 | 3.0 | 3.0 | 3.5 | 3.0 | 2 (quote L2, speaker L2) | |
| Turn · read (`hears`) | 3.5 | 3.5 | 3.5 | 4.0 | 3.5 | 2 (`hears` L3, speaker L2) | |
| Turn · state (verdict + delta) | 3.0 | 2.5 | 3.5 | 3.5 | 3.5 | 3 (dock L3, HUD L2, overlapping Meera card L2) | |
| Consequence · last turn | 2.5 | 2.5 | 2.5 | 4.0 | 3.0 | 2 (climax dock L3, HUD L2) | |
| Debrief · post-call handoff | 2.0 | 2.5 | 2.5 | 4.0 | 3.0 | 1 (Continue L3) | |
| **Overall Round 2 Baseline** | **2.5** | **2.5** | **2.8** | **3.4** | **2.8** | **Avg 2.1 (2 beats breach clean L2/overlap)** | |

#### Pass 2 Quantitative Aliveness & Realism Audit (Pillar 01 · Drill 1, 7 turns)

| Metric | Round 2 Baseline (`03e7f4f`) | Round 2 Target | Measurement Source |
| --- | --- | --- | --- |
| **Life events per turn** (person-caused visible changes: speech, glance, posture shift, interruption, note, artifact) | **2.4 / turn** (speaker quote swap, `hears` line, rare posture flip on miss; 0 seller line, 0 thinking beat, 0 listener reactions, 0 table artifacts) | **≥ 6.0 / turn** (seller line lands → buyer thinking breath → reply → 1–2 ambient L1 listener shifts → `hears` → table slip or agenda advance) | Pass 0 playthrough + `room-session.tsx` |
| **Dead air spans ≥ 600ms** (player waiting with zero on-screen change) | **2 spans / turn** (`0–720ms` commit+thinking gap with wrong prompt flashed; `2920–3570ms` 650ms `STAGGER_ENTRANCE_MS` coach delay after state) | **0 spans ≥ 600ms** (max gap ≤ 420ms; thinking breath bridges `220–720ms`) | Pass 0 timeline + `reveal.ts` + `team-aside.tsx:12` |
| **Realism anchors on screen** (visible 2026 enterprise AI artifacts, not prose-only) | **2 visible** (`\$840k · 100% floor` ledger, `ProofChipBar` on select beats; `DealTableBoard` is hidden on desktop by `lg:hidden`) | **≥ 5 visible** (living table metric/proof slips, turn-based 20-min agenda strip, desktop `DealTableBoard` on interrupt beats, live recorder/timeline, auto-compiled Monday Follow-Up / MAP) | `room-session.tsx`, `deal-table-board.tsx` |
| **Monday-usable takeaways** (reusable post-drill outputs) | **1 passive** (`Moves to sharpen` text comparison on misses only; 0 copyable follow-up, 0 clickable call timeline, 0 next-meeting handoff card) | **3 actionable** (1-click copy Monday Follow-Up / MAP with verified quotes + gaps, clickable Gong-style move timeline, `whoIsNext` next-on-calendar brief) | Debrief capture + `room-session.tsx:1797` |

---

## C. Aliveness log (100ms resolution — Turn 1, `1440×900`)

Captured live on **Pillar 01 · Drill 1 · Turn 1** (Gemma opening on credit memo latency, learner commits Move 2). Cross-referenced against `src/lib/reveal.ts`, `src/components/room-session.tsx:895-926,1438-1450`, and `src/components/reveal/team-aside.tsx:12,41-58`.

| Time | Reveal Beat | What changes on screen | Attention (L3 / L2) | Dead air / Defect |
| --- | --- | --- | --- | --- |
| `0ms` | `commit` | Choice tray unmounts instantly; `ReactionCard` mounts with **`Continue → Enter` already active and clickable**. `setRoom(state)` updates `promptTurn` immediately to **Turn 2 (Jisoo)**. | L3: `Continue` (premature) / L2: tray gone | **P0 DEFECT (`T10`, `C12`):** Player's chosen line vanishes without landing; `Continue` renders 2.9s early. |
| `100ms` | `commit` | Tabletop renders `promptTurn` because `shown('reply')` is still `false` (`room-session.tsx:912`). **Turn 2 spoiler flashes live:** `Head of AI Platform` — *"What do you already know about how we run things here?"* | L3: `Continue` / L2: Jisoo card | **P0 SPOILER BUG (`T10`):** Verified live at `t+341ms` in Pass 0. Breaks causal dialogue completely. |
| `200ms` | `commit → thinking` (`220ms`) | Beat advances to `thinking`. Zero typing indicator, breath, or listener shift renders on Gemma's seat or the tabletop. | L2: speaker (`shadow-float`) | **DEAD AIR START (`220ms`)** — nothing moves for 500ms while Turn 2 speaker sits on table. |
| `300ms` | `thinking` | No visual change. (Pass 0 frame at `t+341ms` confirms Jisoo Turn 2 prompt frozen on table; Meera card overlaps Malcolm's seat.) | L2: speaker, Meera card | *(Dead air continuing: `300ms`)* |
| `400ms` | `thinking` | No visual change. Non-speaking seats (Jisoo, Priya, Malcolm) completely static. | L2: speaker, Meera card | *(Dead air continuing: `400ms`)* |
| `500ms` | `thinking` | No visual change. | L2: speaker, Meera card | *(Dead air continuing: `500ms`)* |
| `600ms` | `thinking` | No visual change. | L2: speaker, Meera card | **DEAD AIR ≥ 600ms (`0–720ms` = `720ms` without authentic turn progress)** |
| `700ms` | `thinking → reply` (`720ms`) | `shown('reply')` flips `true`. Tabletop abruptly snaps **back** from Jisoo's Turn 2 spoiler to Gemma's Turn 1 reply (`"About four hundred memos a week..."`). | L2: quote, Gemma seat | Jarring snap-back caused by `T10`. Non-speaking seats still frozen (`T9`). |
| `800ms–1600ms` | `reply` (`720–1700ms`) | Player reads Gemma's 22-word reply (~980ms dwell). No ambient listener glance (`Jisoo`/`Priya`), no metric slip pinned to the linen table (`T11`). | L2: quote, Gemma seat | Acceptable reading dwell, but 0 ensemble life (`T9`). |
| `1700ms` | `read` (`1700–2400ms`) | `[data-hears]` rises beneath quote on `COLOR.warmPaper` in Instrument Serif italic (`"Gemma hears: ..."`). Strongest beat of the current build. | L3: `hears` / L2: Gemma seat | Clean (Round 1 `UX-05` win). |
| `1800ms–2300ms` | `read` | Reading dwell (700ms). | L3: `hears` / L2: Gemma seat | Clean. |
| `2400ms` | `state` (`2400–2920ms`) | Verdict row, delta chip (`Metrics opened` or `-4% floor`), and `why` line appear in `ReactionCard`; ledger shakes on miss (`animate-guarded-shake`); single audio cue fires (`use-reveal.ts:121`: `tick` or `miss`). | L3: dock / L2: HUD | Clean delta, though `Continue` was already sitting there since `t=0ms` (`C12`). |
| `2500ms–2900ms` | `state` | State dwell (520ms). Table linen remains bare; verified metric does not stick as a room artifact (`T11`). | L3: dock / L2: HUD | Waiting on `STAGGER_ENTRANCE_MS = 650`. |
| `3000ms–3500ms` | `settled` + coach delay | `reveal.settled` completes at `2920ms`, but `TeamAside` (`team-aside.tsx:12`) waits an extra `650ms` before setting `revealedId` (`2920–3570ms`). | L3: dock / L2: Meera card | **DEAD AIR ≥ 600ms (`650ms` silent gap before coach tip swaps, overlapping Malcolm's seat).** |
| `3600ms` | `settled` | Coach card updates (`356×157px`, overlapping `[data-table-surface]` by `247.1×122.9px`). Turn waits for player `Enter`. | L3: dock / L2: Meera card | Overlap persists (`T14`). |

---

## D. Findings

Continuing strictly from Round 1 IDs (`G9`, `B6`, `T8`, `C8`). **All 7 hypotheses (`H1`–`H7`) are verified with evidence, plus 9 newly discovered findings (`56%` net-new beyond `H1`–`H7`).**

| ID | Screen · beat | Lens | Severity | Evidence | Why it matters to the player | Fix spec | Effort | Confidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **T10** | Room · commit → thinking | 1, 6, 9 | **P0** | **Confirms H2 + New P0 Spoiler Bug.** `src/components/room-session.tsx:912` sets `tableTurn = reaction && shown('reply') ? (reaction.replyTurns.at(-1) ?? promptTurn) : promptTurn`, while `commit()` calls `setRoom(state)` immediately so `promptTurn` is already **Turn 2's prompt**. Pass 0 live capture at `t+341ms` caught Turn 2 (*Head of AI Platform: "What do you already know about how we run things here?"*) flashing for 500ms before snapping back to Turn 1's reply. Meanwhile `reaction.learnerTurn` never renders in the room. | Destroys the illusion of a real conversation: the player never sees their own words land, and gets spoiled on the next speaker's line mid-turn. | Cache `prevPromptTurn` inside `reaction` (`prevPromptTurn: promptTurn`). During `commit` (`0–220ms`), render a sleek player-line echo slip (`You · "…"`) anchored at the lower edge of the warm linen table (L2, `dur.rise` upward 8px slide, `ease.settle`) while keeping `prevPromptTurn` static at L1 above it (never `promptTurn`!). During `thinking` (`220–720ms`), settle player echo to L1 and pulse a minimal 3-dot slate thinking breath on the addressed buyer's seat (`speaker` L2). On `reply` (`720ms`), transition cleanly into `reaction.replyTurns.at(-1)`. Reduced motion: instant swap with static `"Listening…"` label, zero slide. | M | High |
| **T14** | Room · all beats (`1440×900`, `1280×800`) | 5, 6, 8 | **P0** | **Confirms H7 + Incomplete UX-07.** Pass 0 bounding-box audit on `03e7f4f`: `[data-backchannel-nudge]` (`src/components/reveal/team-aside.tsx:94-104`) measures `356×157px` positioned at `bottom: 16px, right: 16px`, colliding with `[data-table-surface]` by **`247.1 × 122.9px` (`30,369px²`)** at `1440×900` (`233.9 × 122.9px` at `1280×800`) and physically covering the lower half of Malcolm's right-flank seat (`x=1233, y=309`). Also opens unprompted on Turn 1 and hardcodes `shadow-lift` (`:100`) and pillar colour `ring-scale/40` (`:114`). | A floating widget covering a buyer's face breaks spatial trust and feels like an unfinished overlay, not an executive boardroom. | Replace floating `bottom-4 right-4` card with a **docked non-overlapping inline whisper strip** integrated into the top bar of the Action Dock or collapsible drawer anchored to HUD `#call-backchannel` (zero overlap with `[data-table-surface]` or any `[data-seat]` at `≥ 1024px`). Default collapsed on Turn 1 unless an authored `beat.whisper` or deal-debt alert exists. Strip `shadow-lift` and `ring-scale/40` (drive elevation strictly from `data-attn`). Reduce `STAGGER_ENTRANCE_MS` (`team-aside.tsx:12`) from `650ms` to `120ms` (`MOTION.beat.stagger`). Add geometric non-overlap assertion (`intersectArea === 0`) to `tests/rubric/wide-table.test.ts`. | S | High |
| **C12** | Room · commit → state | 6, 7, 9 | **P0** | **New.** `src/components/room-session.tsx:1438-1450` renders the primary `Continue → Enter` / `See your debrief` button inside `ReactionCard` at `t=0ms` before `shown('state')` is true. Combined with empty `thinking` (`220–720ms`) and `team-aside.tsx:12` (`STAGGER_ENTRANCE_MS = 650`), every turn produces two dead-air spans ≥ 600ms (`0–720ms` and `2920–3570ms`). | Seeing `Continue` immediately invites spamming `Enter` past the buyer's reaction, and 720ms of blank waiting feels like lag instead of a human thinking. | Gate `Continue` / `See your debrief` visibility and L3 focus until `shown('state')` is `true` (keeping `Space`/`Enter` skip wired to `reveal.skip()` with a subtle L0 `Space to skip` caption during `commit/thinking/reply/read`). Bridge `thinking` with the buyer thinking breath (`T10`) and lower coach stagger to `120ms` (`T14`), bringing every inter-beat span under `450ms`. Reduced motion: immediate state render. | S | High |
| **T9** | Room · reply → state | 1, 6 | **P1** | **Confirms H1.** In `src/lib/deal-room.ts` (`chooseMove`), only the speaking role's `cold` state mutates; `src/components/reveal/wide-table-stage.tsx` renders all 3 non-speaking seats at frozen opacity/posture with zero visual reaction during `reply` or `state`. | Real buying committees react together: ducking a risk question with Credit makes Model Risk stiffen and Procurement take note. Silent statues make the room feel like 1-on-1 flashcards. | Add an ambient **L1 ensemble micro-reaction** on 1–2 domain-relevant silent seats during `reply`/`state` (strictly L1: zero shadow, zero new badge, zero floating glyph). Reuse existing seat sub-line (`"Taking notes"`, `"Checking risk"`, `"Leaning in"`, `"Guarded"`), apply a subtle `dur.rise` (`240ms`) border-hairline tint (`profit`/`caution`/`leak` token border), and `2px` inward horizontal lean (`translateX(±2px)`). Driven deterministically by Logic Ticket `L-06`. Reduced motion: sub-line text updates with zero translate. | M | High |
| **T11** | Room · all turns | 3, 5, 7 | **P1** | **Confirms H3.** Pass 0 measurements: `[data-table-surface]` is `1031×304px` (`313,424px²`) of warm linen, yet verified buyer stats (`"400 memos/wk · <2h SLA"`, `"$1M token cap"`) vanish once the turn advances and pinned `ProofChipBar` items disappear off-table. | In an enterprise deal room, numbers and proof accumulate on the table between people. Wiping the table clean every turn erases momentum and hides earned leverage. | Add a **Living Table Artifact Strip** pinned along the lower inner edge of `[data-table-surface]` (L1 ambient, `height ≤ 36px`, max 4 archival slips in `paper` + `hairline`, `rounded-sm`). When a signal verifies (4 bars bound to buyer turn) or a `ProofChip` is pinned, an archival slip slides onto the linen (`dur.scene` `440ms`, `ease.settle`) showing `<dot> Signal · Verbatim Stat`. Clicking any slip opens its exact bound buyer quote in a quiet popover. Reduced motion: opacity fade in place. | M | High |
| **T12** | Room · interrupt beats (`≥1024px`) | 3, 11 | **P1** | **New (Major Discovery).** `src/components/room-session.tsx:1154-1180` wraps `<DealTableBoard>`—a complete interactive 3-lane enterprise architecture matrix (`Data Plane / Model Patching / 2am P1 Ops`) with live hover-preview consequence states AND a `4000ms` silence nudge—inside `<div className="lg:hidden">`. It is **100% invisible on desktop and laptop**! | One of the most authentic 2026 enterprise AI artifacts already built in the repo is completely hidden from primary desktop/laptop players (`1440×900`, `1280×800`). | Remove `lg:hidden` and dock `<DealTableBoard>` into the lower-center linen zone of `[data-table-surface]` on `beat.kind === 'interrupt'` (L1 resting, previews `aligned`/`risk` lane states on choice hover/focus at L1 so the tray remains sole L3). Compact 3-column horizontal strip (`max-h-[104px]`) so `1280×800` holds the fold cleanly. | S | High |
| **G10** | Room · HUD & top bar | 2, 3 | **P1** | **Confirms H4.** Gemma's Turn 1 opener explicitly says *"We have about twenty minutes"*, yet `src/components/reveal/deal-telemetry-ribbon.tsx` and the top bar only count `0 of 7` quiz segments. Zero agenda progression or meeting time budget exists. | `3 of 7` reads like a survey progress bar. Enterprise sellers manage a 20-minute exec calendar block: burning turns on fluff squeezes Next Steps. | Replace raw `N of 7` caption on `≥ md` with a **Turn-Based Meeting Agenda Strip** (no ticking countdown clock—honours `G07`): 3 hairline phases (`Opening` · `Value & Risk` · `Next step`) plus a calm turn-derived clock readout (`~20 min` → `~14 min` → `~8 min` → `~2 min`) computed by `L-07`. At `≤ 5 min`, tint label to `caution-ink`. Reduced motion: static text update. | M | High |
| **C9** | Consequence · last turn + Debrief | 4, 9 | **P1** | **Confirms H5 + Dead Code Discovery.** Final turn `[data-drill-complete]` prints static `Forecast: Pipeline` when stage holds; `room-session.tsx:1841` leads Debrief with school-report copy (`Drill passed. 86%`); and **`room-session.tsx:1797-1800` computes `const next = whoIsNext(...)` and NEVER renders `next` anywhere in the Debrief JSX!** | Senior AEs care whether the deal advanced, what ACV floor held, what signal is still open, and who sits across the table next—not whether they got a B+. | Lead Debrief Band A with **deal outcome first** (`"Discovery secured · \$840k protected"` / `"Deal at risk · 1 signal unverified"`), moving `%` into the 3-column strip beside `Floor protected` and `Deal stage`. Render the already-computed `next` (`whoIsNext`) as a crisp **"Next on calendar"** handoff strip above Band C showing the next buyer's portrait, role, and opening pressure. On the final turn climax, show locked signal names (`"Metrics locked · 96% floor"`) when forecast stage holds. | M | High |
| **C10** | Debrief · move by move | 3, 4, 7 | **P1** | **New.** `src/components/room-session.tsx:1888-1908` renders `Move by move · 6 of 7 strong` as 7 non-interactive `h-2.5 w-6` `<li>` pills. Players cannot click a pill to inspect which turn lost `-4%` floor or locked `Metrics`. | Gong/Chorus trained sellers to scrub the exact moment a call turned. Inert dots waste high-value forensic real estate right under the headline. | Upgrade `Move by move` into a **Clickable Call Timeline** (pure CSS + React state): each segment is a `<button>` (`min-h-8`, `aria-pressed`) showing turn number + status tone (`bg-profit`/`bg-leak` + verified dot). Selecting a turn opens one compact inline **Call Moment Card** directly beneath (`Buyer said` → `You said` → `Room effect` + `Elite line` if missed). Defaults to first miss (or peak signal turn on 100%). | S | High |
| **C11** | Debrief · right rail | 3, 4 | **P1** | **Confirms H6.** Pass 0 Debrief capture: shows `Buyer proof`, `Moves to sharpen`, and `Skills you built`, but zero copyable artifact a rep can paste into Slack, Salesforce, or a Monday customer follow-up email. | If the player leaves with nothing reusable on Monday morning, the drill remains an isolated game instead of a field weapon. | Add an **Auto-Compiled Monday Follow-Up & Mutual Action Plan** card at the top of the Debrief right rail (`L-08`, zero typing): structured into `Confirmed` (verbatim bound buyer quotes), `Open gap` (unverified signals flagged in `caution`), and `Next step` (from `whoIsNext`), with one `.btn-quiet` **`Copy for Monday`** button (`navigator.clipboard.writeText` + 1.5s `Copied` confirmation). | M | High |
| **T13** | Room · your move (idle) | 1, 2 | **P1** | **New.** Outside the hidden `DealTableBoard` (`lg:hidden`), sitting idle on `Your move` for 10–60s produces zero room response (`room-session.tsx` has no idle-presence effect). | Real executives don't stare silently forever when a seller freezes; a subtle human tell after ~12s brings the table alive without a stressful countdown timer. | Add a gentle, **non-punitive ambient silence cue** after `12000ms` idle on `ready`: active speaker's seat sub-line shifts to quiet italic (`"Checking calendar"`, `"Waiting on your read"`, `"Glances at model risk"`). Resets on hover/focus/key; zero score penalty, zero timer bar. Reduced motion: text swap only. | S | Med |
| **G11** | Room · HUD + tabletop + seats | 5, 6, 10 | **P2** | **Confirms H7 + Incomplete UX-06 & UX-12.** Four verified craft leaks on `03e7f4f`: (1) `deal-telemetry-ribbon.tsx:172` uses `bg-ink text-paper` on `#call-backchannel` unread count pill; (2) `wide-table-stage.tsx:261` hardcodes `shadow-float` on active speaker `<button>`; (3) `wide-table-stage.tsx:430` uses `t-micro uppercase` (`10px`) tabletop eyebrow; (4) `team-aside.tsx:100,114` hardcodes `shadow-lift` and pillar colour `ring-scale/40` inside the neutral room. | Residual ink misuse, leaky shadows, pillar colour in the neutral room, and 10px uppercase text keep the UI one notch below Linear/Stripe craft. | (1) Switch `#call-backchannel` unread pill to `bg-paper text-charcoal border border-hairline`; (2) remove hardcoded `shadow-float` on speaker button and `shadow-lift`/`ring-scale/40` on `TeamAside` (drive elevation purely from `data-attn`); (3) promote tabletop speaker eyebrow from `t-micro uppercase` to `t-label` (`12px` sentence case). Enforce all four in `tests/rubric/attention.test.ts`. | S | High |
| **G12** | Room · beat audio & haptics | 5, 7 | **P2** | **New.** `src/components/sound.ts:8` defines only 4 cues (`tick`, `miss`, `bell`, `tension`), and `src/components/reveal/use-reveal.ts:121` plays only 1 sound per turn (on `state`). Choice commit, buyer reply landing, and proof slip pinning are silent. | Tactile micro-audio per beat (Linear/Superhuman Foley polish) makes a 3-second turn sequence feel physical instead of flat. | Extend `sound.ts` (Web Audio API, zero deps, gated on Settings `Sound` toggle + `!prefers-reduced-motion`) with 3 ultra-short (`40–65ms`, gain `≤ 0.04`) cues: `commit` (soft mechanical key click), `reply` (warm muffled table tap), `pin` (crisp paper snap on slip arrival). Fire from `use-reveal.ts` per beat; keep `navigator.vibrate(8)` subtle on mobile touch commit. | S | Med |
| **B7** | Brief · who matters (`1440×900`, `1280×800`) | 1, 6 | **P2** | **New (Missed UX-09 acceptance item).** Pass 0 Brief audit at `1440×900`: all 4 seats in `TableStrip` render at identical dimensions (`235×96px`), identical `bg-paper`, `opacity: 1`. Target-signal owners (Gemma for `Metrics`, Jisoo for `Economic buyer`) look identical to supporting seats. | Players enter the room without a clear pre-call map of who holds the keys to the two target signals. | Split Brief committee row into **Key seats** (speakers owning target-signal beats at `L2` with `Holds {Signal}` inline beneath role) and **Also at the table** (remaining seats at `L0` compact strip, `opacity: 0.65`, flat hairline). | S | High |
| **B8** | Brief · mobile (`390×844`) | 11 | **P2** | **New.** Pass 0 mobile capture at `390×844`: Brief `Enter the room` CTA sits at `y = 800.4..856.4px`, clipping **`12.4px` below the `844px` fold**. (Also logged transient `403` console warnings on `/avatars/cast-49.webp` and `/avatars/cast-16.webp` in sandboxed browser.) | Mobile learners should see the primary action cleanly on entry without scrolling past 12px of clipped button chrome. | Tighten mobile Brief vertical spacing (`py-3`, `gap-3`), stack compact 2×2 key-seat pills on `< sm`, collapse non-key seats into 1-line `"+2 others at the table"` disclosure so `Enter the room` lands at `bottomY ≤ 812px` (`390×844`). Add Brief fold assertion to `scripts/phone-check.cjs`. | S | High |
| **L-05** | Room · StanceTargetBeat | 1, 3, 7 | **P0 (Logic)** | **New Logic Bug.** `src/components/reveal/tactile-beats.tsx:146-185`: (1) line `:183` calls legacy `firstNameForRole('default', seat.role)` instead of `castLookup` (violating one-cast parity); (2) line `:153-156` **`handleStance` completely ignores `targetKey`** (Step 1 stakeholder pick does nothing!); (3) lines `:147-151` hardcode `Quantify → kind: 'elite'`, `De-risk → kind: 'weak'`, `Challenge → kind: 'trap'` (100% cheat tell!). | Breaks cast parity, creates a fake two-step choice where picking the buyer does nothing, and hands every player a trivial cheat tell (`always click Quantify`). | Separate **Logic Ticket `L-05`**: render `seat.name` from `castLookup`, wire `targetKey` into move resolution/consequence, and derive stance buttons dynamically from the beat's shuffled moves (never hardcoding `Quantify = elite`). | S | High |

### Pass 4: Top-8 Benchmarks (Mechanic Borrowed)

| # | Problem | Benchmark | Concrete Mechanic to Borrow | Target Ticket |
| --- | --- | --- | --- | --- |
| 1 | Silent statues during turns (`T9`) | **Football Manager** | Individual match-day team-talk body language shifts per seat when you address one person | `UX-21`, `L-06` |
| 2 | Spoiler flash & missing player line (`T10`, `C12`) | **Oxenfree / Ace Attorney** | Player dialogue lands first, brief human beat bridges to reply, never pre-empting next speaker | `UX-15`, `UX-17` |
| 3 | Blank linen table after quotes (`T11`) | **Her Story / Papers Please** | Earned facts and verified proof accumulate physically on the desk surface for re-reading | `UX-20` |
| 4 | Hidden interactive architecture board (`T12`) | **L.A. Noire** | Inspecting live evidence/architecture lanes during an objection before locking stance | `UX-18` |
| 5 | "Twenty minutes" with zero time feel (`G10`) | **Citizen Sleeper / 80 Days** | Turn-derived time budget where moves advance the meeting agenda without a ticking arcade clock | `UX-25`, `L-07` |
| 6 | Inert move-by-move dots (`C10`) | **Gong / Chorus** | Clickable call timeline scrubbing exact buyer turns, risk moments, and verified milestones | `UX-22` |
| 7 | Zero Monday takeaway (`C11`) | **Granola / Otter** | Live call notes auto-compiled into a shareable post-call summary & Mutual Action Plan | `UX-24`, `L-08` |
| 8 | Floating coach overlap, ink/pillar leaks, silent clicks (`T14`, `G11`, `G12`) | **Linear / Superhuman / Stripe** | Zero-overlap docked surfaces, strict semantic color discipline, subtle Foley key/tap cues | `UX-16`, `UX-19`, `UX-27` |

---

## E. Concepts (Pass 5: Look Around Corners)

### Concept 1: The Living Deal Table (Archival Proof & Metric Slips)
- **Moment:** When Gemma concedes *"400 credit memos a week and two hours per file"*, a crisp warm-paper slip slides onto the oak-and-linen table edge: `Metrics · 400 memos/wk (<2h)` with a verified green dot. By Turn 6, the table physically holds the evidence you earned—or looks conspicuously bare if you missed.
- **Truth:** Real enterprise AI rooms revolve around shared numbers—token budgets, latency SLAs, shadow-AI leakage, model-risk sign-off dates. Sellers anchor every late-call pushback by pointing back to the exact number the buyer put on the table ten minutes earlier.
- **Foundation:** Extends `deriveSignalLedgerStatuses`, `ProofChipBar`, and `WideTableStage`'s existing `1031×304px` table container using existing `paper`, `hairline`, and `profit` tokens.
- **Smallest trial:** Render max 4 slips on Pillar 01 · Drill 1 from `grade.bindings` verified buyer turns (`UX-20`), clickable to inspect the verbatim quote. Measure time-to-pick on late turns and learner recall in daily reps.
- **Risk:** Visual clutter if slips compete with the active quote. Mitigate by capping at 4 slips, locking them to L1 (`height ≤ 34px`, flat hairline), and truncating to 4-word metric tags.

### Concept 2: Live AI Meeting Notetaker → Auto-Compiled Monday MAP
- **Moment:** Throughout the call, an unobtrusive ambient pill (`Notes · 2 captured`) quietly logs verified buyer commitments in the background—just like Granola or Gong sitting in a 2026 Zoom room. The instant the call ends, the Debrief hands you a clean, ready-to-copy **Monday Follow-Up & Mutual Action Plan** containing the buyer's exact words, explicit `[GAP: Economic Buyer unverified]` callouts where you missed, and the agreed next step.
- **Truth:** Every real enterprise AI call in 2026 has an AI notetaker running, and top AEs send a 5-line, buyer-quoted recap within 15 minutes of hanging up. Seeing a blank `[GAP]` line in your own follow-up teaches MEDDPICC discipline faster than any red percentage grade.
- **Foundation:** Pure deterministic projection of `record.transcript` + `grade.bindings` + `whoIsNext` (`L-08`). Zero LLM calls, zero typing, works offline on static export across `allPaths`.
- **Smallest trial:** Ship the Debrief right-rail `Monday Follow-Up` card with 1-click Copy (`UX-24`, `L-08`). Track copy-button click rate and whether players re-run drills when an `[Open gap]` appears.
- **Risk:** Could feel boilerplate if copy isn't grounded in the call. Mitigate by populating every bullet verbatim from bound buyer `transcript_turn_id` quotes.

### Concept 3: Ensemble Micro-Reactions & Silent Alliance Shifts
- **Moment:** You answer Gemma (Head of Credit) with a generic product pitch. Gemma replies politely—but at the same moment, Priya (Model Risk) subtly shifts to `Guarded` on the upper-right flank (`"Checking risk"`) and Malcolm (Procurement) leans back (`"Price lever"`). On the next turn, you realize the real threat isn't Gemma—it's the two people listening quietly across the table.
- **Truth:** Enterprise AI deals rarely die from the person speaking; they die from the CISO, Model Risk lead, or CFO who went quiet at minute 8 and vetoed the pilot in Slack afterward. Reading silent stakeholders is the core senior-AE skill.
- **Foundation:** Extends `postureFor`, `RoomState.cold`, and `WideTableStage` corner seats (`UX-21`, `L-06`). Zero new badges or floating icons—only the existing seat role sub-line and subtle L1 hairline tint.
- **Smallest trial:** Add deterministic per-signal sensitivity mapping (`L-06`) so misses on risk/price/governance topics cool the matching silent seat on the `state` beat.
- **Risk:** Distracting if all 3 silent seats animate every turn. Cap at **max 1–2 silent seat shifts per turn**, strictly at L1 (`opacity ≤ 1`, zero shadow, zero bounce).

### Concept 4: Turn-Based 20-Minute Exec Calendar & Silence Tell
- **Moment:** The room header reads `Opening · ~20 min left`. Strong moves advance cleanly (`Value & Risk · ~14 min`); a defensive tangent or trap burns extra minutes (`Next step · ~3 min left · Running short`). If you freeze for 12 seconds on a tough objection, the buyer subtly glances at their calendar (`"Checking calendar"`) without a jarring arcade countdown.
- **Truth:** Executives grant 20 minutes, not unlimited turns. Time scarcity forces concise discovery and makes "earning the next meeting" feel urgent without breaking enterprise tone.
- **Foundation:** Extends `roomProgress(room)` in `deal-telemetry-ribbon.tsx` and the idle timer pattern already proven in `deal-table-board.tsx` (`4000ms` silence nudge). Zero ticking clock (`G07`-compliant).
- **Smallest trial:** Ship turn-derived agenda phases + 12s ambient silence cue (`UX-25`, `UX-27`).
- **Risk:** If time math disagrees with beat count, players feel cheated. Keep minute deductions strictly deterministic (`-3m` standard turn, `-5m` trap/tangent, floor of `2 min` on final beat).

---

## F. Build tickets

Ordered strictly by **impact ÷ effort**. Every UX ticket applies to all paths in `allPaths`, respects `ATTENTION` (`≤ 1 L3, ≤ 2 L2`), uses only `src/lib/tokens.ts` and CSS-only `MOTION`, and leaves game scoring/content untouched (logic changes live separately in `L-05`–`L-08`).

### UX-15: Fix Turn 2 spoiler flash, land the player's line, and add buyer thinking breath
- **Findings:** T10, C12
- **Files likely touched:** `src/components/room-session.tsx`, `src/components/reveal/wide-table-stage.tsx`, `src/app/globals.css`, `tests/rubric/reveal.test.ts`
- **Spec:** Store `prevPromptTurn` inside `reaction` state on `commit()`. Never render the newly advanced `promptTurn` while `reaction` is active; hold `prevPromptTurn` at L1 during `commit` (`0–220ms`) and `thinking` (`220–720ms`), then transition cleanly to `reaction.replyTurns.at(-1)` on `reply` (`720ms`). During `commit` and `thinking`, render `reaction.learnerTurn.content` as an ink-left-bordered echo slip at the lower edge of the table (`L2` on `commit`, settling to `L1` on `thinking`, `dur.rise` upward 8px slide). On `thinking`, show a subtle 3-dot CSS opacity breath (`MOTION.ease.settle`, `1200ms` loop, `slate` dots) inside the addressed buyer's seat (`L2`). Reduced motion: instant text placement, static `"Thinking…"` label, no slide or dot pulse.
- **Acceptance criteria:**
  - Given any turn commit, DOM text at `t+100ms` and `t+400ms` NEVER contains Turn `N+1`'s prompt text.
  - Given a commit, the player's chosen line is visible in the room during `commit` and `thinking`, and the addressed buyer displays a thinking cue during `220–720ms`.
  - Given `prefers-reduced-motion`, zero translate/pulse animations run and the sequence still holds.
- **Visual check:** Compare `r2_p1_dialogue_and_ensemble.html` Before vs After (`commit` and `thinking` beats at `1440×900` and `390×844`).
- **Out of scope:** Changing dwell constants in `MOTION.beat` or dialogue text.

### UX-16: Dock `#call-backchannel` so it never overlaps the table or Malcolm's seat
- **Findings:** T14
- **Files likely touched:** `src/components/reveal/team-aside.tsx`, `src/components/room-session.tsx`, `tests/rubric/wide-table.test.ts`
- **Spec:** Remove `fixed bottom-4 right-4` positioning from `[data-backchannel-nudge]` on desktop. Dock active whispers into a dedicated non-overlapping 1-line inline strip docked to the top of the Action Dock (or right-aligned collapsible popover anchored under HUD `#call-backchannel`, strictly clearing `[data-table-surface]` and all 4 corner seats). Keep collapsed by default on Turn 1 unless an authored `beat.whisper` or deal-debt alert exists. Lower `STAGGER_ENTRANCE_MS` (`team-aside.tsx:12`) from `650` to `120` (`MOTION.beat.stagger`). Strip `shadow-lift` (`:100`) and `ring-scale/40` (`:114`).
- **Acceptance criteria:**
  - At `1440×900` and `1280×800`, bounding-box intersection between `[data-backchannel-nudge]` and `[data-table-surface]` is `0px²`, and intersection with every `[data-seat]` is `0px²`.
  - On Turn 1 with no authored whisper, the backchannel starts collapsed.
- **Visual check:** Turn 1 `yourmove` and `state` at `1440×900` and `1280×800`: Malcolm's full portrait and role are unobstructed.
- **Out of scope:** Backchannel message authoring.

### UX-17: Gate `Continue` CTA on `state` beat and eliminate dead-air gaps ≥ 600ms
- **Findings:** C12
- **Files likely touched:** `src/components/room-session.tsx` (`ReactionCard`), `src/components/reveal/use-reveal.ts`
- **Spec:** In `ReactionCard` (`room-session.tsx:1438-1450`), withhold the primary `Continue → Enter` / `See your debrief` button (and its L3 focus) until `shown('state')` is `true`. While `commit`, `thinking`, `reply`, or `read` are active, show a quiet L0 `Space to skip` affordance in the footer right slot (`t-chip text-slate`) so power users keep instant `Space`/`Enter` skipping via `reveal.skip()` without seeing a premature primary button. Combined with `UX-15` and `UX-16`, ensure zero dead-air spans ≥ 600ms across the full turn.
- **Acceptance criteria:**
  - At `t+100ms` and `t+1000ms` post-commit, `Continue` is not visible as an L3 CTA.
  - At `state`, `Continue` rises (`dur.rise`) and receives focus (`preventScroll: true`).
  - Pressing `Enter` or `Space` during `reply` still advances via `skipLandsOn`.
- **Visual check:** Aliveness log re-capture at `100ms` intervals shows 0 spans ≥ 600ms.
- **Out of scope:** Changing `skipLandsOn` skip targets.

### UX-18: Un-hide `<DealTableBoard>` on desktop interrupt beats
- **Findings:** T12
- **Files likely touched:** `src/components/room-session.tsx:1154-1180`, `src/components/reveal/deal-table-board.tsx`
- **Spec:** Remove the `lg:hidden` wrapper around `<DealTableBoard>` on `beat.kind === 'interrupt'`. Render it as a compact 3-column horizontal strip (`Data Plane · Model Patching · P1 Ops`) docked at the lower edge of `[data-table-surface]` at `L1` (`paper` fill, `hairline` border, `rounded-panel`, `max-h-[104px]`). Hovering or focusing a move card previews lane statuses (`aligned` in `profit-soft`/`profit-ink`, `risk` in `leak-soft`/`leak-ink`) without raising the board above L1, keeping the choice tray as the sole L3. Reduced motion: instant colour swap on hover/focus.
- **Acceptance criteria:**
  - On desktop `1440×900` and `1280×800`, `<DealTableBoard>` is visible (`display !== 'none'`) on interrupt beats and fits above the fold with the choice tray.
  - Hovering/focusing choice 1–3 updates lane previews live.
- **Visual check:** `r2_p2_living_table_and_agenda.html` interrupt mode at `1440×900` and `1280×800`.
- **Out of scope:** Adding new board lanes beyond the 3 existing ones.

### UX-19: Finish `UX-06` and `UX-12` craft polish (ink discipline, shadow/pillar leaks, 12px eyebrow)
- **Findings:** G11
- **Files likely touched:** `src/components/reveal/deal-telemetry-ribbon.tsx:172`, `src/components/reveal/wide-table-stage.tsx:261,430`, `src/components/reveal/team-aside.tsx:100,114`, `tests/rubric/attention.test.ts`
- **Spec:** (1) Change `#call-backchannel` unread count pill (`deal-telemetry-ribbon.tsx:172`) from `bg-ink text-paper` to `bg-paper text-charcoal border border-hairline`; (2) remove hardcoded `shadow-float` on active speaker `<button>` (`wide-table-stage.tsx:261`) and `shadow-lift`/`ring-scale/40` on `TeamAside` (`team-aside.tsx:100,114`) so elevation comes strictly from `data-attn` and zero pillar colour enters the neutral room; (3) promote tabletop speaker eyebrow (`wide-table-stage.tsx:430`) from `t-micro uppercase` (`10px`) to `t-label` (`12px` sentence case). Add static assertions in `tests/rubric/attention.test.ts`.
- **Acceptance criteria:** `pnpm test tests/rubric/attention.test.ts` passes; zero `10px` text in the active deal room; zero pillar accent rings in the neutral room; ink appears strictly on the 5 approved act/selection jobs.
- **Visual check:** Room `yourmove` at `1440×900` and `1280×800`.
- **Out of scope:** Hub screens.

### UX-20: Living Deal Table — earned archival proof & metric slips on the linen
- **Findings:** T11
- **Files likely touched:** `src/components/reveal/wide-table-stage.tsx`, `src/components/room-session.tsx`, `src/app/globals.css`
- **Spec:** Add a bottom-edge L1 artifact strip inside `[data-table-surface]` (`flex flex-wrap items-center gap-2`, `min-h-0` when empty). Whenever a MEDDPICC signal reaches verified (4 bars bound to a buyer turn) or a `ProofChip` is pinned during the session, slide a compact archival slip (`bg-paper border border-hairline rounded-sm px-2.5 py-1 t-chip`, `dur.scene` `440ms`) onto the linen showing `<dot> Signal · Short Stat` (max 4 slips). Tapping/clicking a slip opens an accessible popover showing the exact bound verbatim buyer quote. Reduced motion: opacity fade only.
- **Acceptance criteria:**
  - Verified signals and pinned proofs persist visibly on the table across subsequent turns.
  - Slips stay at L1 (`shadow: none`, never competing with L2 quote or L3 tray).
  - Works on every path in `allPaths`.
- **Visual check:** `r2_p2_living_table_and_agenda.html` Turn 4 state with 2 verified slips on the linen.
- **Out of scope:** Changing proof verification rules (`assertEvidenceInvariant` stays untouched).

### UX-21: Ambient L1 ensemble micro-reactions on silent committee seats
- **Findings:** T9
- **Files likely touched:** `src/components/reveal/wide-table-stage.tsx`, `src/components/room-session.tsx`, `src/app/globals.css`
- **Spec:** Consuming the deterministic listener delta from `L-06`, update up to 2 silent seats on the `reply` / `state` beat: show a concise 2-word live state in their existing seat sub-line (`"Leaning in"`, `"Taking notes"`, `"Checking risk"`, `"Guarded"`—no floating glyph or extra badge), tint their seat border for one beat (`profit`/`caution`/`leak` token border), and apply a `2px` inward lean (`translateX(±2px)`, `dur.rise` `240ms`, `ease.settle`). Strictly capped at L1 (`shadow: none`, `scale: 1`). Reduced motion: sub-line text updates cleanly with zero horizontal shift.
- **Acceptance criteria:**
  - At least 1 non-speaking seat visibly reacts on ≥ 50% of turns without increasing L2/L3 count.
  - Zero new floating badges or stance icons over portraits.
- **Visual check:** `r2_p1_dialogue_and_ensemble.html` `reply` and `state` beats showing Priya & Malcolm ambient shifts.
- **Out of scope:** Authoring new buyer dialogue lines.

### UX-22: Clickable Gong-style Call Timeline in Debrief (`Move by move`)
- **Findings:** C10
- **Files likely touched:** `src/components/room-session.tsx:1888-1908`
- **Spec:** Convert the 7 inert `<li>` pills in `Move by move` into interactive `<button>` segments (`aria-pressed`, keyboard navigable, `min-h-8`) displaying turn number plus compact status tone (`bg-profit` for strong, `bg-leak` for miss, small white dot when that turn verified a signal). Selecting any segment opens one compact inline **Call Moment Card** directly beneath the bar (`Turn N · Speaker` → buyer line → your line → room delta + elite move if missed). Defaults to the first missed turn (or peak signal turn on 100%).
- **Acceptance criteria:**
  - Every move in `room.picks` is clickable/keyboard-focusable and displays its exact buyer prompt, player move, and outcome.
  - Works on `390×844` and `1440×900`.
- **Visual check:** `r2_p3_monday_debrief_and_map.html` Call Timeline interactive inspector.
- **Out of scope:** Changing grading or `MovesToSharpen` data model.

### UX-23: Deal-moving Debrief headline + render `whoIsNext` ("Next on calendar")
- **Findings:** C9
- **Files likely touched:** `src/components/room-session.tsx:1797-2015`
- **Spec:** Reframe Debrief Band A headline around deal movement (`"Discovery secured · \$840k protected"` / `"Deal at risk · Signals unverified"` / `"Committee walked out"`) with the `%` score integrated into the 3-column summary strip (`Floor protected`, `Deal stage`, `Signals`). Wire the already-computed `next = whoIsNext(...)` (`room-session.tsx:1797-1800`) into a compact **"Next on calendar"** handoff strip above Band C (`Continue`) showing the next meeting's buyer portrait (`RolePortrait`), name/role, and opening tension. On the final room climax (`[data-drill-complete]`), show the verified signal names locked (`"Metrics locked · 96% floor"`) rather than static `"Forecast: Pipeline"` when stage holds.
- **Acceptance criteria:**
  - `whoIsNext` renders on every passed non-boss drill across `allPaths`.
  - Debrief headline leads with deal state, not a bare school percentage.
- **Visual check:** `r2_p3_monday_debrief_and_map.html` Band A + Next on calendar card.
- **Out of scope:** Forecast calculation formula (`src/lib/forecast.ts`).

### UX-24: Auto-Compiled Monday Follow-Up & Mutual Action Plan (1-click copy, zero typing)
- **Findings:** C11
- **Files likely touched:** `src/components/room-session.tsx:2016-2073`, `src/lib/follow-up-map.ts` (new, paired with `L-08`)
- **Spec:** Add a **"Monday Follow-Up & MAP"** card at the top of the Debrief right rail (`bg-paper border border-hairline rounded-panel p-5`). Renders 3 ultra-concise sections populated from `L-08`: (1) `Confirmed` (verbatim buyer quotes bound to verified signals), (2) `Open gap` (any unverified target signal flagged in `caution-soft`/`caution-ink`), and (3) `Agreed next step` (from `whoIsNext` / pillar step). Include one `.btn-quiet` **`Copy for Monday`** button (`navigator.clipboard.writeText` + 1.5s `Copied` confirmation). Zero free-text inputs.
- **Acceptance criteria:**
  - Clicking `Copy for Monday` writes a clean, buyer-quoted recap to clipboard with zero placeholders or invented facts.
  - Missing signals visibly surface as an `Open gap` row.
  - Zero `<input>` or `<textarea>` elements added (`zero typing` guardrail intact).
- **Visual check:** `r2_p3_monday_debrief_and_map.html` right-rail MAP card + copy state.
- **Out of scope:** Email/CRM integrations or free-text editing.

### UX-25: Turn-Based 20-Minute Meeting Agenda Strip (no ticking clock)
- **Findings:** G10
- **Files likely touched:** `src/components/reveal/deal-telemetry-ribbon.tsx`, `src/components/room-session.tsx`
- **Spec:** Replace the quiz-like `0 of 7` caption in the room top bar on `≥ md` with a 3-phase meeting agenda bar (`Opening` · `Value & Risk` · `Next step`) paired with a calm turn-derived remaining-time readout (`~20 min` → `~14 min` → `~8 min` → `~2 min`, driven by `L-07`). Current phase uses `text-ink font-medium`, completed phases show a subtle `profit` dot, and `≤ 5 min` shifts the minute readout to `text-caution-ink`. Zero ticking `setInterval` timer (`G07`-compliant).
- **Acceptance criteria:**
  - Agenda phases advance deterministically with room turns; no countdown timer ticks while idle.
  - Works cleanly across 5-, 6-, and 7-beat drills on `allPaths`.
- **Visual check:** `r2_p2_living_table_and_agenda.html` top ribbon across Turns 1, 4, and 7.
- **Out of scope:** Time-out walkout mechanics.

### UX-26: Brief `UX-09` completion — promote target-signal seats + hold mobile `390×844` fold
- **Findings:** B7, B8
- **Files likely touched:** `src/components/room-session.tsx` (Brief phase), `src/components/reveal/table-strip.tsx`, `scripts/phone-check.cjs`
- **Spec:** On Brief (`1440×900` and `1280×800`), separate the committee into **Key seats** (speakers owning this drill's target-signal beats, rendered as promoted cards with `Holds {Signal}` in `t-chip text-charcoal`) and **Also at the table** (remaining seats at `L0` compact strip, `opacity: 0.65`, flat hairline). On mobile (`≤ sm`, `390×844`), compress Brief spacing (`gap-3`, `py-3`) and fold non-key seats into a 1-line disclosure (`+2 others at the table`) so `Enter the room` lands at `bottomY ≤ 812px`. Add a Brief fold assertion to `scripts/phone-check.cjs`.
- **Acceptance criteria:**
  - At `1440×900`, target-signal seat cards have visually distinct hierarchy over non-target seats.
  - At `390×844`, `Enter the room` `getBoundingClientRect().bottom <= 844`.
- **Visual check:** Brief captures at `1440×900` and `390×844`.
- **Out of scope:** Pre-call play copy or pod logic.

### UX-27: Ambient 12s silence cue + per-beat Foley audio polish
- **Findings:** T13, G12
- **Files likely touched:** `src/components/room-session.tsx`, `src/components/reveal/wide-table-stage.tsx`, `src/components/sound.ts`, `src/components/reveal/use-reveal.ts`
- **Spec:** (1) On `ready`, start a non-punitive `12000ms` idle timer (cleared on choice hover/focus/commit). When triggered, show a quiet L1 italic cue under the active speaker's role (`"Checking calendar"` / `"Waiting on your read"`). Zero score impact, zero timer bar. (2) Add 3 subtle Web Audio Foley cues to `sound.ts` (`commit` soft click `40ms`, `reply` muted table tap `65ms`, `pin` paper snap `50ms`, gain `≤ 0.04`) fired from `use-reveal.ts` on beat entry when Settings `Sound` is enabled and `prefers-reduced-motion` is false.
- **Acceptance criteria:**
  - After 12s idle on `Your move`, active speaker shows an ambient L1 cue; hovering any move clears it immediately.
  - With Sound off or `prefers-reduced-motion` on, zero audio plays.
- **Visual check:** Idle `ready` state at `t+12s` on `1440×900`.
- **Out of scope:** Speech synthesis or voice acting.

---

### Logic tickets (separate; no UX ticket changes game logic)

| ID | Finding | Change | Needs |
| --- | --- | --- | --- |
| **L-05** | `L-05` (`tactile-beats.tsx:146-185`) | Fix `StanceTargetBeat`: (1) replace `firstNameForRole('default', seat.role)` with `castLookup` (`seat.name`) for one-cast parity; (2) bind Step 1 `targetKey` so addressing the right vs wrong stakeholder actually routes the move/outcome; (3) derive Step 2 stance buttons dynamically from the beat's shuffled moves instead of hardcoding `Quantify = elite`, `De-risk = weak`, `Challenge = trap`. | Code + new regression test in `tests/rubric/deal-room.test.ts` & `tests/rubric/cast-parity.test.ts` |
| **L-06** | `T9` | Add a deterministic pure helper `deriveEnsembleReactions(room, pick, seats)` in `src/lib/deal-room.ts` that maps a turn's signal/failure mode to 1–2 silent seat reactions (`{ seatKey, cue, tone }`) using role-domain relevance (e.g., risk/security miss cools Model Risk; discount/ROI miss alerts Procurement; verified metric warms Champion). Keeps `chooseMove` scoring untouched. | Code + unit test in `tests/rubric/live-deal.test.ts` |
| **L-07** | `G10` | Add a pure helper `deriveMeetingAgenda(room)` returning `{ phase: 'opening' \| 'value_risk' \| 'next_step', minutesRemaining: number, runningShort: boolean }` across 5–7 beat drills, optionally deducting 2 extra minutes on `trap` picks (floored at 2 min on final turn). | Code + unit test in `tests/rubric/live-deal.test.ts` |
| **L-08** | `C11` | Add a pure deterministic builder `compileMondayFollowUp(record, grade, next)` in `src/lib/follow-up-map.ts` that assembles `confirmed[]` (only from bound verified `transcript_turn_id` buyer quotes), `openGaps[]` (unverified target signals), and `nextStep` (from `whoIsNext`), plus a clean plain-text formatter for clipboard copy. | Code + evidence-invariant test in `tests/rubric/grader.test.ts` |

---

## G. Prototypes (Pass 7 — Top 3 Before / After Interactive Shells)

Three standalone single-file HTML prototypes built on `src/lib/tokens.ts` values, CSS-only `MOTION`, `≤ 1 L3 / ≤ 2 L2`, interactive **Before / After** toggles, `?rm=1` reduced-motion support, and keyboard shortcuts `1–3` / `Enter` / `Space`:

| # | Prototype | What it demonstrates (Before vs After) |
| --- | --- | --- |
| 1 | `r2_p1_dialogue_and_ensemble.html` | **Alive Turn, Dialogue & Ensemble Reactions (`UX-15`, `UX-16`, `UX-17`, `UX-21`):** Before reproduces the live `03e7f4f` Turn 2 spoiler flash, premature `Continue`, frozen silent seats, and overlapping Meera card. After lands the player's line on the table, plays Gemma's thinking breath, shifts Priya & Malcolm ambiently at L1, docks Meera cleanly out of collision, and gates `Continue` on `state`. |
| 2 | `r2_p2_living_table_and_agenda.html` | **Living Deal Table, Agenda & Desktop Board (`UX-18`, `UX-20`, `UX-25`):** Before shows the bare `1031×304px` linen, `3 of 7` quiz counter, and hidden desktop `DealTableBoard`. After accumulates verified metric/proof archival slips on the table (clickable to inspect quotes), runs the turn-based 20-min agenda strip, and surfaces `DealTableBoard` hover previews on desktop interrupt beats. |
| 3 | `r2_p3_monday_debrief_and_map.html` | **Deal-Moving Debrief, Call Timeline & Monday MAP (`UX-22`, `UX-23`, `UX-24`):** Before shows the school-grade `86%` headline, inert 7-pill row, missing `whoIsNext`, and zero copyable artifact. After leads with deal outcome, turns `Move by move` into a clickable Gong-style moment inspector, renders `Next on calendar`, and ships a 1-click Copy `Monday Follow-Up & MAP` with verified buyer quotes and visible gap warnings. |

---

## H. Open questions and guardrail challenges

1. **[Guardrail Challenge #1 — Enterprise Tone / Timed Window] Allow ONE *Oxenfree*-style 4-second soft interrupt window per pillar (zero countdown clock)?**
   - **Evidence:** `docs/ux-teardown-r2.md` §6 bans countdown timers (`G07`), yet `Catch the line` (`beat.kind === 'interrupt'`) currently waits indefinitely, stripping away the real-world tension of jumping in before Procurement hijacks the room.
   - **Benchmark:** *Oxenfree* / *Mass Effect* — a quiet, organic interrupt moment that passes cleanly if you stay silent (silence itself becomes a valid, realistic choice).
   - **Smallest trial:** A single 4-second soft progress hairline (no ticking numbers, no red alarm, paused under `prefers-reduced-motion`) on 1 `Catch the line` beat in Pillar 02 · Drill 2; letting it expire cleanly records "Let them finish" rather than an auto-fail.
   - **Recommended default:** **Hold for Round 3** unless Benney wants to pilot it behind a flag; ship `UX-25` (turn-based agenda) and `UX-27` (non-punitive 12s silence cue) first.

2. **[Guardrail Challenge #2 — Static Export / Persistence] Permit an optional local-only "Deal Book" archive of copied Monday MAPs across drills?**
   - **Evidence:** `C11` (`H6`) asks what a seller takes into Monday and how they see growth over time. Today, verified buyer proof lives per-drill and disappears into the path once the learner clicks `Continue`.
   - **Benchmark:** *Granola* / *Her Story* — an accumulating deal notebook you can re-open before the next meeting.
   - **Smallest trial:** Save the `compileMondayFollowUp` output (`L-08`) into existing `localStorage` trajectory state and surface a read-only `Call Notes` tab inside `/brief` (zero server calls, static export intact).
   - **Recommended default:** **Approve for Wave 2** of Round 2 build (right after `UX-24` lands on Debrief).

3. **Should `StanceTargetBeat` (`L-05`) be repaired immediately in Wave 1 or retired?**
   - **Evidence:** `src/components/reveal/tactile-beats.tsx:146-185` breaks cast parity (`firstNameForRole`), ignores `targetKey`, and hardcodes `Quantify = elite` (100% cheat tell).
   - **Recommended default:** **Repair in Wave 1 (`L-05`)** with `castLookup`, real `targetKey` routing, and shuffled move-derived stance labels.

4. **Desktop `<DealTableBoard>` scope (`UX-18`):** Once un-hidden from `lg:hidden` on interrupt beats, should it also surface on Pillar 02/03 architecture & security beats?
   - **Recommended default:** **Un-hide on `interrupt` beats first (`UX-18`)** to verify `1280×800` fold clearance, then expand to architecture-tagged beats in a follow-up PR.

5. **Static avatar `403` warnings observed in sandboxed browser:** Pass 0 logged transient `403` console warnings on `/avatars/cast-49.webp` and `/avatars/cast-16.webp`.
   - **Recommended default:** Verify `pnpm validate:cast` and live asset headers in `.github/workflows/live-check.yml`.

6. **Commit location for this teardown:** Keep this report as an artifact for Claude synthesis, or open a docs-only PR committing `docs/ux-teardown-r2-antigravity.md`?
   - **Recommended default:** Wait for Benney's go-ahead before opening a docs PR so `main` stays untouched until synthesis.

---

## Appendix I: Exact Code-Level Verification Traces (for Claude Code Synthesis)

These verbatim code pointers let Claude verify every finding on `03e7f4f` in one pass without grepping:

1. **Turn 2 Spoiler Bug (`T10`):**
   - `src/components/room-session.tsx:912`:
     ```ts
     const tableTurn = reaction && shown('reply') ? (reaction.replyTurns.at(-1) ?? promptTurn) : promptTurn;
     ```
   - Because `commit()` immediately calls `setRoom(nextState)`, `promptTurn` advances to Turn `N+1` at `t=0ms` while `shown('reply')` is `false` until `t=720ms`. Result: Turn `N+1` renders on the tabletop for `0–720ms`, then snaps back to Turn `N`'s reply at `720ms`.
2. **Premature `Continue` CTA (`C12`):**
   - `src/components/room-session.tsx:1438-1450`: `<button type="button" onClick={onContinue} className="btn-ink-cta">Continue …</button>` renders unconditionally inside `ReactionCard` without checking `shown('state')`.
3. **Coach Overlap + 650ms Dead Air + Pillar Colour Leak (`T14`, `G11`):**
   - `src/components/reveal/team-aside.tsx:12`: `const STAGGER_ENTRANCE_MS = 650;`
   - `src/components/reveal/team-aside.tsx:100`: `className="team-aside-card animate-nudge-in rounded-nudge border-l-3 shadow-lift ..."` (hardcoded `shadow-lift`)
   - `src/components/reveal/team-aside.tsx:114`: `ringClass="ring-1 ring-scale/40"` (pillar colour `scale` inside neutral deal room)
   - Live Pass 0 geometry: `[data-backchannel-nudge]` = `356×157px`, intersects `[data-table-surface]` (`1031×304px`) by `247.1 × 122.9px` (`30,369px²`) at `1440×900` and `233.9 × 122.9px` at `1280×800`, physically overlapping Malcolm's seat (`x=1233, y=309`).
4. **Desktop-Hidden `<DealTableBoard>` (`T12`):**
   - `src/components/room-session.tsx:1154-1156`:
     ```tsx
     {beat.kind === 'interrupt' && (
       <div className="lg:hidden">
         <DealTableBoard ... />
     ```
5. **Residual Craft Leaks (`G11`):**
   - `src/components/reveal/deal-telemetry-ribbon.tsx:172`: `bg-ink px-1 t-chip tabular-nums text-paper` on `#call-backchannel` unread badge.
   - `src/components/reveal/wide-table-stage.tsx:261`: `className="seat-card-active ... shadow-float"` (hardcoded even when `speakerAttn = 1`).
   - `src/components/reveal/wide-table-stage.tsx:430`: `className="hidden whitespace-nowrap t-micro font-medium uppercase text-slate sm:inline"` (`10px` uppercase eyebrow).
6. **Dead `whoIsNext` & Inert Timeline (`C9`, `C10`):**
   - `src/components/room-session.tsx:1797-1800`: `const next = useMemo(() => (grade.passed && !isBoss && trajectory ? whoIsNext(...) : null), [...]);` — computed and never referenced anywhere in JSX.
   - `src/components/room-session.tsx:1888-1908`: `Move by move` renders static `<li className="h-2.5 w-6 rounded-full ...">` with zero click/inspect handler.
7. **`StanceTargetBeat` 3-Way Logic Bug (`L-05`):**
   - `src/components/reveal/tactile-beats.tsx:146-156`: `targetKey` state is never read inside `handleStance(kind)`; `stances` hardcodes `quantify → elite`, `derisk → weak`, `challenge → trap`.
   - `src/components/reveal/tactile-beats.tsx:183`: `{firstNameForRole('default', seat.role)} · {seat.name}` bypasses `castLookup`.
8. **Single-Cue Audio (`G12`):**
   - `src/components/sound.ts:8`: `export type Cue = 'tick' | 'miss' | 'bell' | 'tension';`
   - `src/components/reveal/use-reveal.ts:111-122`: fires `play(kind === 'elite' ? 'tick' : 'miss', soundOn)` once per run at `plan.soundAt`.

---

## Appendix II: Suggested Wave Ordering for Claude Code Build Synthesis

- **Wave 1 — Truth, Dialogue Continuity & Zero Overlap (1 PR):**
  - `UX-15` (fix Turn 2 spoiler flash + player echo slip + buyer thinking breath)
  - `UX-16` (dock backchannel with zero table/Malcolm overlap + `120ms` stagger)
  - `UX-17` (gate `Continue` CTA on `state`, zero dead air ≥ 600ms)
  - `UX-18` (un-hide desktop `<DealTableBoard>` from `lg:hidden`)
  - `UX-19` (finish `UX-06`/`UX-12` ink, shadow, `ring-scale`, 12px eyebrow + `attention.test.ts` guards)
  - `L-05` (fix `StanceTargetBeat` cast parity, `targetKey` wiring, remove hardcoded `Quantify = elite` tell)
- **Wave 2 — Living Room: Ensemble, Table Artifacts & Meeting Time (1 PR):**
  - `L-06` + `UX-21` (ambient L1 ensemble micro-reactions on silent seats)
  - `UX-20` (Living Deal Table earned archival metric/proof slips)
  - `L-07` + `UX-25` (turn-based 20-min meeting agenda strip, no ticking clock)
  - `UX-27` (12s non-punitive silence cue + 3 Web Audio Foley cues in `sound.ts`)
- **Wave 3 — Deal-Moving Debrief, Monday MAP & Brief Completion (1 PR):**
  - `UX-22` (clickable Gong-style Call Timeline in `Move by move`)
  - `UX-23` (deal-outcome Debrief headline + render `whoIsNext` "Next on calendar")
  - `L-08` + `UX-24` (auto-compiled Monday Follow-Up & MAP with 1-click copy, zero typing)
  - `UX-26` (Brief key-seat promotion + mobile `390×844` fold fix + `phone-check.cjs` assertion)
