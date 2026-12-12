# HANDOFF.md

Written 2026-12-10, when work moved between agents (Claude Code to Google Antigravity). Read `AGENTS.md` first: it holds the rules and gates. This file says where the work stands, so nobody duplicates, contradicts or patches over it. Update the "Recently shipped" and "Open" lists in the PR that changes them.

## Branch protection on `main` (Benney sets this once in GitHub)

Until this is on, GitHub lets any agent merge a red PR or push straight to `main`. Settings, Branches, Add classic branch protection rule, pattern `main`, then tick: Require a pull request before merging (approvals 0); Require status checks to pass, and add the check `verify`; Do not allow bypassing the above settings. Leave force pushes and deletions off. Antigravity's merges then wait for the same CI as Claude's.

## Recently shipped (on `main`)

| PR | What | Where it lives |
| --- | --- | --- |
| this | UX teardown R2 wave 1 (bugs): the next prompt no longer flashes before the reply, Continue waits for the state beat (a quiet Skip stands in), the slider and stance mechanics are retired (fixed answer tells), DealTableBoard has no hover preview or silence timer, the coach docks flat in flow under the table, phone debrief bar fixed, debrief names the next meeting. | `tests/rubric/attention.test.ts` (R2 wave 1) |
| 243, 244, 245 | UX teardown R1 built in three waves: the room plays its reveal beats, `ATTENTION`/`BEAT_ATTENTION` levels via `data-attn`, truth fixes (verified-only ribbon, no generic coach, unread count, posture-derived trust), one feedback stack with the floor delta, "X hears" layer, drill-complete + forecast move, readable seat roles, keyboard focus on the first choice, carried-in on the seat, phone fold, brief CTA above 800px. Rewind removed (never repeat). | `tests/rubric/attention.test.ts`, `scripts/phone-check.cjs ... fold` |
| 209 | Motion system: one CSS choreography (screen fade, cascade, press, keycap, answer landing) | `MOTION` in `src/lib/tokens.ts`, `src/app/globals.css`, `tests/rubric/motion.test.ts` |
| 210 | Trophy cabinet on Skills: editorial ink-and-wash awards, gated on real wins | `src/lib/awards.ts`, `src/lib/trophy.ts`, `src/components/trophy/`, `tests/rubric/awards.test.ts` |
| 211 | Grok Build seat and Commonwealth Bank room (home loan COBOL wedge, CISO veto) | `curriculum/arcs/vertical_agents__banking_fsi__grok_build.json`, `curriculum/cases.json` |
| 212 | UX blueprint fixes: neutral room, one top bar, step bar matches count, Rivals at `/brief/rivals` | `docs/qa/2026-12-09-ux-blueprint.md`, `tests/rubric/blueprint.test.ts` |
| 213 | Brief Account leads with thesis, deal value, veto and rival; the rest folds | `src/lib/brief.ts`, `src/components/brief/` |
| 214 | Page headers: title only, one type style; the path switcher names the path | `src/components/masthead.tsx` |
| 215 | 10x dual-agent audit kit: framework, 17 guardrails, Grok and Gemini briefs, intake, perf budget | `docs/qa/10x/`, `scripts/qa-intake.ts`, `scripts/perf-probe.cjs`, `tests/rubric/perf-budget.json` |
| 216 | Front door rebuild: static server page, the room is the hero, career ladder, "Which room is yours?" | `src/app/page.tsx`, `src/components/home/`, `docs/qa/2026-12-09-homepage-teardown.md` |
| 217 | Live fresh-start check follows the new front door | `scripts/fresh-start-check.cjs`, `.github/workflows/live-check.yml` |
| 218 | Front door round 2: hero CTA "Start a live deal →", counted proof strip, live veto, every posture shown | `src/components/home/hero-sandbox.tsx`, `src/components/home/hero-script.ts` |
| 219 | Headline and default title: "Own the room where AI gets bought." | `src/app/page.tsx`, `src/lib/site.ts` |
| 222 | Skills UX upgrade: interactive trophy cabinet, default-open family, `.btn-lit` due reps, talk-track disclosures | `src/app/skills/page.tsx`, `tests/rubric/awards.test.ts` |
| 223 | Path, Brief Account, and Rivals UX: `.action-lit` current step, live Deal Context rail, veto portrait, threat/counter contrast | `src/app/path/page.tsx`, `src/components/brief/brief-card.tsx`, `src/app/brief/page.tsx`, `src/app/brief/rivals/page.tsx` |
| 224 | Commercial acumen daily reps: 24 senior-grade cards across 4 enterprise domains, interleaved into `/reps` | `curriculum/acumen.json`, `src/lib/acumen.ts`, `src/app/reps/page.tsx`, `tests/rubric/acumen.test.ts` |
| 225–227 | 10x Solo Upgrade (PRs A–C): Deal Debt & delayed detonation, War Room Comms in `BriefSheet`, `RedlineClauseBeat`, haptics, hairline SVG Forensics curve, 6-axis diagnostic, Proof-of-Work Dossier | `src/lib/deal-debt.ts`, `src/lib/forensics.ts`, `src/components/skills/deal-equity-chart.tsx`, `src/components/skills/six-axis-diagnostic.tsx`, `src/components/trophy/proof-dossier.tsx`, `tests/rubric/deal-debt.test.ts` |
| 228 | 10x Solo Upgrade (PR D): Counter-FUD drill launch from Rivals, `Hostile Board` pressure mode, Career Target Focus, Ghost snapshot on reset, JSON Save Bundle import/export | `src/app/settings/page.tsx`, `src/app/brief/rivals/page.tsx`, `src/app/reps/page.tsx`, `src/lib/persistence.ts` |
| 229–230 | Anti-Quiz Deal Room (Steps 1–4, zero-clock `G07`-clean): `#call-backchannel` multi-turn SE thread, always-visible live ACV floor & reversible `At risk` signals, `ProofChipBar` (Q–R + click), Stakeholder Cut-Ins, and `HoldTheLineInline` 1-beat conviction pushback | `src/lib/anti-quiz.ts`, `src/components/reveal/backchannel-thread.tsx`, `src/components/reveal/proof-chip-bar.tsx`, `src/components/reveal/hold-the-line.tsx`, `src/components/reveal/deal-sheet.tsx`, `src/components/room-session.tsx`, `tests/rubric/anti-quiz.test.ts` |
| 231 | Account Pod (`SellerTeam`) 3-stage Deal Room: collision-free 3-person pod allocator (`PORTRAIT_MANIFEST`), Stage 1 `DealPodCard` & `PreCallPlaySelector`, Stage 2 named multi-person `#call-backchannel` (`SE`/`RVP`/`Legal` portraits + CSS typing pulse), Stage 3 `StrategyBreakout` delegation room & `PodAlignmentCard` unlocking delegated Proof Chips | `src/lib/account-pod.ts`, `src/components/reveal/deal-pod-card.tsx`, `src/components/reveal/pre-call-play-selector.tsx`, `src/components/reveal/strategy-breakout.tsx`, `src/components/reveal/pod-alignment-card.tsx`, `src/components/reveal/backchannel-thread.tsx`, `src/components/room-session.tsx`, `tests/rubric/account-pod.test.ts` |
| 232–236 | Unified Spatial Framework: mathematically centered 56px global header (`minmax(0, 1fr) auto minmax(0, 1fr)`), fixed `480px` Emerald-Halogen segmented nav capsule, `BrandMark` pixel parity, and `y = 0` top-edge parity across `/path`, `/brief`, `/skills`, and `/settings` with left-rail `DEAL ARC`, `BRIEF SECTIONS`, and `DAILY REPS` cards | `src/components/app-shell.tsx`, `src/components/masthead.tsx`, `src/app/globals.css`, `src/app/path/page.tsx`, `src/app/brief/`, `src/app/skills/page.tsx`, `src/app/settings/page.tsx` |
| 237 | Spatial Spec v4 Deal Room (Wide Table POV & Diegetic Team Aside): 44px horizontal `DealTelemetryRibbon`, full-width `WideTableStage` (`960×440` SVG table, 4 perimeter corner seats, spotlight vs receded states, collision-safe thought bubbles), 3-state `TeamAside` (`ping` / `pill` / slide-over `TeamAsideDrawer`), and 3-column Action Dock | `src/components/reveal/deal-telemetry-ribbon.tsx`, `src/components/reveal/wide-table-stage.tsx`, `src/components/reveal/team-aside.tsx`, `src/components/room-session.tsx`, `src/app/globals.css`, `tests/rubric/wide-table.test.ts` |
| 238 | Spatial Spec v4.1 Stability & Polish Pass (`D-01`–`D-12`): `100dvh` 4-row `.drill-shell` (`CLS = 0.000`, zero scroll at `1440×900` & `1280×800`), deterministic `3×3` `.wide-table-stage` (zero top-seat clipping, untruncated names, softened archival executive table, clean thought bubble), zero quote duplication in fixed Row 4 `ReactionCard` with solid Editorial Ink `.btn-ink-cta` `Continue → [Enter]`, single derived telemetry selector, `4.5s` hover-pausing Whisper Ping auto-collapse, and `L`/`C`/`Esc` keyboard ergonomics | `src/lib/tokens.ts`, `src/components/ui.tsx`, `src/app/globals.css`, `src/components/reveal/deal-telemetry-ribbon.tsx`, `src/components/reveal/wide-table-stage.tsx`, `src/components/reveal/team-aside.tsx`, `src/components/room-session.tsx`, `tests/rubric/wide-table.test.ts` |
| 239 | Principal Spatial UI Architecture & Craft Pass (`P0-1`–`P0-9`, Phases 1–3): Flex-aware `100dvh` zero-scrollbar `.drill-shell`, centered `.boardroom-cluster` (`24–28px` orbital proximity, symmetric horseshoe + 5-seat arc, `opacity: 1` readable inactive seats, direct speech vector bridge, directional emotional temperature wash, dead-centered upward thought bubbles), unseated guest speaker parity (zero bystander fallback), compact 2-col `HoldTheLineInline` + consequence banner, single-row `ProofChipBar`, `CATCH THE LINE` keycaps, portaled `z-50` `BriefSheet` & `TeamAsideDrawer`, visible backchannel newest message, and full-committee Debrief | `src/lib/tokens.ts`, `src/app/globals.css`, `src/components/brief/brief-sheet.tsx`, `src/components/reveal/wide-table-stage.tsx`, `src/components/reveal/hold-the-line.tsx`, `src/components/reveal/proof-chip-bar.tsx`, `src/components/reveal/backchannel-thread.tsx`, `src/components/reveal/team-aside.tsx`, `src/components/reveal/role-portrait.tsx`, `src/components/reveal/table-strip.tsx`, `src/components/reveal/deal-telemetry-ribbon.tsx`, `src/components/room-session.tsx`, `tests/rubric/wide-table.test.ts` |
| 240 | Deal Room Focus-Scale, Proximity & Backchannel Upgrade: Instrument Serif italic tabletop dialogue (`27→36px`), Zoom-In active speaker (`240–254px`, `48px` avatar, `1.5px` ink border) vs Contracted silent seat pills (`150–160px × 44px`, `0.78` opacity, zero-shift hover tooltip), expanded inlaid trapezoid table with `12px` bevel & `Remote / Dialed-In` badge, right-sized `336–356px` persistent `#call-backchannel` Side Nudge (`650ms` staggered entrance, zero auto-dismiss, `24px` header avatar, `14px` body), `600ms` Enter-key accidental-skip guard, and `New tip from` reaction pill | `src/lib/tokens.ts`, `tailwind.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/reveal/role-portrait.tsx`, `src/components/reveal/thinking-bubble.tsx`, `src/components/reveal/wide-table-stage.tsx`, `src/components/reveal/team-aside.tsx`, `src/components/room-session.tsx`, `tests/rubric/layout.test.ts`, `tests/rubric/wide-table.test.ts` |
| 241 | UX Cohesion Workstream 1 (Editorial Ink & Atelier CTAs): purged legacy `.btn-lit` / `.action-lit` rainbow gradients across all routes and path nodes in favour of unified solid Editorial Ink `.btn-primary` / `PrimaryInkButton` (`#181715` fill, `#FAF8F4` text, `#2A2825` hover, `Enter` keyboard hints), solid Editorial Ink `UP NEXT` circular node with `6px` emerald live indicator dot on `/path/`, and no-rainbow-gradient regression gate in `design-system.test.ts` | `src/lib/tokens.ts`, `src/app/globals.css`, `src/components/ui.tsx`, `src/app/path/page.tsx`, `src/app/brief/page.tsx`, `src/components/reveal/strategy-breakout.tsx`, `src/components/room-session.tsx`, `tests/rubric/design-system.test.ts`, `tests/rubric/brand.test.ts`, `tests/rubric/ux-audit.test.ts`, `tests/rubric/motion.test.ts`, `tests/rubric/awards.test.ts` |

Earlier milestones are in `git log` and the ledgers in `docs/qa/`.

## Open or waiting (do not start these without Benney)

- **UX/UI teardown Round 2 (2026-12-13).** Prompt `docs/ux-teardown-r2.md`; both reads and the merged plan are in `docs/ux-teardown-r2-output.md` (section I) and `docs/ux-teardown-r2-antigravity.md`. Building in three waves. Do not un-hide `DealTableBoard` or bring back fixed-tell tactile mechanics (see section I.1). Benney's calls: agenda minutes readout, voices trial.
- **UX/UI teardown Round 1 (2026-12-12).** Built in PRs 243, 244 and the Wave 3 PR (see Recently shipped). Not built yet: UX-09 full brief beats (who-matters cards, play consequence lines), UX-04 delta travelling to the HUD, UX-14 dev overlay. Still Benney's call: table size, CTA rule docs (guardrails G02/G03 still say gradient while PR 241 shipped ink).
- **Deal progress and cast strip, PR 195 (open, not merged, from 2026-12-06).** A focused cast strip (speaker plus two faces plus a `+N` stack) and a live MEDDPICC track in the ledger and debrief. Benney never gave the merge OK, and `main` has moved a long way since, so it needs a rebase onto `main` and a fresh green CI before it can merge. Rebase this PR; do not rebuild the cast strip or deal track from scratch.
- **Grok Build (PR 211 shipped).** Grok Build's logo is missing (the build machine could not download it): it is listed in `AWAITING_MARK` in `tests/rubric/logos.test.ts` until Benney supplies the file. A Xero room was offered but not approved; Xero's accuracy and training claims did not verify, and a ResMed room fails product fit (no public healthcare win).
- **Hilbert AI (PRs 201 to 203 shipped: Super Retail Group, Coles, Dan Murphy's on the Commerce track).** Hilbert's logo is missing too (also in `AWAITING_MARK`). Dan Murphy's anchors on Hilbert's other Commerce wins (`sameTrack` in `tests/rubric/product-fit.test.ts`); do not loosen the unanchored ratchet without Benney's yes.
- **Company seats.** Phase 1 and 2a shipped (onboarding is category, company, industry; `curriculum/seat_deals/`; seat gates). Writing every remaining company in every layer was planned one layer per PR. Wait for Benney to pick the next layer before you start one.
- **Front door queue (from the homepage teardown):** the first drill opens on small talk, too many taps to the first move, onboarding that assembles the room, a founder footnote (needs Benney's own wording; never invent titles).
- **Speed:** every app route paints "Loading…" until a ~621 KB gzip curriculum chunk runs (LCP about 8s on a mid phone). Splitting it is the biggest speed lever. Lower `tests/rubric/perf-budget.json` as routes get lighter; never raise it.
- **Desktop app layout** (side nav, wider column instead of the 560 column on large screens): an idea, not approved.

## Do not rebuild (extend these)

| System | Extend here | Gate |
| --- | --- | --- |
| Design tokens (sizes, colours, radii, spacing, motion) | `src/lib/tokens.ts`, `tailwind.config.ts`, `docs/design-system.md` | `tests/rubric/design-system.test.ts`, `tests/rubric/motion.test.ts` |
| UI primitives (`FocusScreen`, `ListGroup`, `MasteryBadge`, buttons) | `src/components/ui.tsx`, `src/components/glyph.tsx`, `src/components/app-shell.tsx` | `tests/rubric/ux-audit.test.ts` |
| Logo and brand assets | `src/components/logo.tsx`, `scripts/brand-assets.cjs`, `docs/brand.md` | `tests/rubric/brand.test.ts` |
| Cast (faces, names, roles) | `src/data/cast/cast-registry.ts`, `src/lib/role-archetypes.ts` (`castLookup`), `src/components/seat-strip.tsx` | `tests/rubric/cast-parity.test.ts`, `pnpm validate:cast` |
| Company logos | `src/lib/logos.ts` (`publicAsset`) | `tests/rubric/logos.test.ts` |
| Curriculum format and validation | `curriculum/`, `src/lib/curriculum/schema.ts`, `src/lib/curriculum/load.ts`, `src/lib/curriculum/similarity.ts` | `tests/rubric/curriculum.test.ts`, `pnpm curriculum:validate` |
| Deal room engine and buyer simulator | `src/lib/deal-room.ts`, `src/lib/simulator.ts`, `src/components/room-session.tsx`, `src/lib/reveal.ts` | `tests/rubric/deal-room.test.ts`, `tests/rubric/dialogue.test.ts`, `tests/rubric/live-deal.test.ts` |
| Grading and the forecast | `src/lib/grader.ts`, `src/lib/forecast.ts` | `tests/rubric/grader.test.ts`, `tests/rubric/live-deal.test.ts` |
| Authored arcs (company rooms) | `curriculum/arcs/`, `curriculum/interrupts.json`, `curriculum/cases.json` | `tests/rubric/arc-quality.test.ts`, `tests/rubric/cases.test.ts` |
| Paths, progress beat, locks, recap, review | `src/lib/path.ts`, `src/lib/paths.ts` (`allPaths`), `src/lib/review.ts` | `tests/rubric/path.test.ts` |
| Company seats | `curriculum/seat_deals/`, `curriculum/competition.json`, `curriculum/plays.json` | `tests/rubric/seat-specificity.test.ts`, `tests/rubric/product-fit.test.ts` |
| Brief hub (Account, Pitch, Rivals) | `src/lib/brief.ts` (`dealBrief`), `src/components/brief/` | `tests/rubric/brief.test.ts` |
| Competition and battlecards | `curriculum/competition.json`, `src/lib/competition.ts` | `tests/rubric/competition.test.ts` |
| Field signals | `curriculum/field_signals.json`, `src/lib/field-signals.ts` | `tests/rubric/field-signals.test.ts` |
| Deal canvas | `src/components/deal-canvas.tsx`, `src/lib/canvas.ts` | `tests/rubric/canvas.test.ts` |
| Trophy cabinet | `src/lib/awards.ts`, `src/lib/trophy.ts`, `src/components/trophy/` | `tests/rubric/awards.test.ts` |
| Sound | `src/components/sound.ts` | `tests/rubric/live-deal.test.ts` |
| Persistence (only module that touches `localStorage`) | `src/lib/persistence.ts`, `src/lib/store.ts` | `tests/rubric/store.test.ts` |
| Front door | `src/app/page.tsx`, `src/components/home/` | `tests/rubric/fresh-start.test.ts`, `scripts/fresh-start-check.cjs` |
| Shared challenge links | `src/lib/challenge.ts` | `tests/rubric/company-path.test.ts` |
| Outside QA loop | `docs/qa-method.md`, `docs/qa/10x/`, `scripts/qa-intake.ts`, `scripts/qa-briefs.ts` | `tests/rubric/qa-themes.test.ts`, `tests/rubric/qa-10x.test.ts` |
| CI learnings (BMAD) | `scripts/ci-learnings.mjs`, `scripts/ci-local.sh` | the `bmad-ci-learnings` artifact |

## Decisions already made (rejected ideas stay rejected)

- Framer Motion and any animation library: rejected (CSS choreography instead).
- Raw hex, new accent colours, ink-filled primary buttons, gradient headline text, a second CTA on a screen: rejected.
- Daily goals, placement checks, end-of-pillar replay or capstone gauntlets, points: removed.
- Gauges, timers, combos, strike bars, lifelines, confetti, mascots: rejected.
- Free-text answers in the deal room: rejected (zero typing).
- Invented quotes, metrics, executives or customer wins in rooms or on the front door: never.
- Real executives as personas: never; roles only, and simulated people say so (`account.disclosure`).
- A Klarna-style single-buyer hero room: rejected as too niche; the hero shows committee depth and a veto.

Past ledgers in `docs/qa/` list every finding that was adopted or rejected, and why. Check them before proposing a fix that sounds new.
