# AGENTS.md: AI GTM: Deal Master

This repo follows the spec in the PRD. Read the PRD section that matches your change before you start.

## Non-negotiable architecture rules

1. Curriculum-as-code: never hardcode vendor names, vertical objections, buyer copy, skills, talk tracks or MEDDPICC rubrics in React components. Load all domain data from `curriculum/{clusters,verticals,frameworks,rubrics,skills,scenarios}/*.json` `curriculum/diagnostic.json` and `curriculum/room.json`, validated by Zod in `src/lib/curriculum/schema.ts` and cross-checked in `src/lib/curriculum/load.ts`.
   - The skill is the central entity: 24 skills in 4 families (F fundamentals, M MEDDPICC, C consumption, E executive). Each has a talk track (strong move, weak move, proof) and a 2-minute rep.
   - Every drill lists `practices_skills`, every skill is practiced somewhere, and every MEDDPICC signal maps to exactly one M skill.
   - Every cluster x vertical pair has a scenario with a `consumption_profile`. Add a pair and you add its scenario.
2. Multi-trajectory isolation: never overwrite a user's progress when switching trajectories. Progress lives under its own trajectory id. Transferable MEDDPICC score lives in `globalCompetencies`.
3. Anti-checkbox grading: a MEDDPICC signal may reach 4 bars (verbatim proof) only when it is bound to a non-null buyer `transcript_turn_id`. Learner text never raises a signal. Keep `assertEvidenceInvariant` in `src/lib/grader.ts` and the matching check constraint in `src/db/schema.ts`. Consumption skill evidence follows the same rule through `assertSkillEvidenceInvariant`.
   - Proof points come only from verified buyer proof. Never award points for time spent, clicks or learner text.
4. Profit, Not Pilots design system, light mode only:
   - Paper #FFFFFF surfaces, deep #F4F5F7 panels, ink #0E1116 text, slate #5E6672 secondary text.
   - Fonts: Bricolage Grotesque for display and stats, Geist for everything else. One strict type ramp in `src/app/globals.css`: `t-display` 40 > `t-title` 28 > `t-heading` 20 > `t-item` 16 > `t-body` 15 > `t-small` 13 > `t-label` 12 (plus `t-figure` for stat numbers, `t-quote`, `t-chip`, `t-brand`). No ad hoc `text-[Npx]` in components; `tests/rubric/design-system.test.ts` enforces it (Benney, 2026-11-29).
   - Colour jobs never overlap: the brand gradient is the one action per view; ink marks selection and the active tab; profit green is done and progress; pillar colours are identity only (labels, icons, the solid unit header band). Violet is the people pillar, not a UI accent. Radii: `rounded-panel` for rows, headers and panels, `rounded-xl` for 40px icon tiles, `rounded-full` for nodes and pills.
   - No explanatory sentences on screen (Benney, 2026-11-29): crisp labels and values; detail nests in a disclosure or a confirm dialog. Hub screens (Skills, Settings) are a `t-title`, then `ListGroup` sections of rows from `src/components/ui.tsx`. A default state shows nothing (no "Not started" pills).
   - Say it once across modules too (Benney, 2026-11-29): a drill brief carries only that drill's objective, the signals to win (chips), new faces and its field signal. Pass rules and the account story show on the first room of a path, then fold into an "Account" disclosure; no pillar idea line on drills (the concept card owns it); the concept card names the account once on Pillar 01 and never lists the cast. A clean debrief drops the empty "habit to fix" card.
   - Flow screens open the same way: close or back plus progress in the top bar, then icon tile, kicker (`t-label`), title (`t-title`), lede (`t-lede`). The path opens on one unit header, a solid band in the pillar's colour (never black: Benney rejects dark cards as "an old terminal") (pillar, title, four course segments) and the current node is the action, with a Start tooltip; there is no second Start button.
   - Pillars (base, soft, ink): value #FF9E6B / #FFF0E8 / #B85A24, work #4C9DFF / #E8F2FF / #1F6FD1, people #C77DFF / #F6EBFF / #8A3CC7, scale #2EC4A6 / #E2F8F3 / #12806B. Profit #0B9F6E (ink #08734F) for verified proof. Leak #F03E3E (ink #C92A2A) for red flags.
   - The spectrum gradient (`.btn-lit`) appears once per view, on the primary action only.
   - One decision per screen: `FocusScreen` with a sticky footer for flows, `AppShell` with the bottom nav for hubs. Feedback arrives as a profit or leak sheet with a short "why".
   - Say each thing once. A buyer quote appears once, in the conversation. A feedback drawer on a pass shows a short verdict ("Economic buyer verified"), one line on why, and Continue, with no disclosures: the buyer's proof is already marked in the conversation. A miss names the failure in one line and folds the elite move into a single disclosure. Secondary state such as the MEDDPICC tracker is a collapsed pill, never a permanent row.
   - The deal room reads as one dialogue (Benney, 2026-11-26). Follow `docs/dialogue-style.md`: every buyer reply answers the exact move, comes from the person addressed, and is never generic or reused. The buyer raises a topic before the seller asks about it, and no line is said twice. `tests/rubric/dialogue.test.ts` plays every session on every path in CI to enforce this.
   - Symbols over codes. Markets, verticals and skill families carry a `glyph` in their JSON, rendered by `src/components/glyph.tsx` inside an `IconTile`. Every skill and path module carries a topic `glyph` too (drill and arc scene `glyph`, falling back to the first skill's), so path nodes show what they teach, never a generic play symbol. Never show internal codes (F1, M2) to learners. Show mastery as a `MasteryBadge` (word plus symbol), not a bar meter.
   - Thin-stroke lucide icons, four-bar mastery and signal indicators, dashed borders for unverified or locked states.
   - Gamification stays performance based: streak, the deal forecast and proof. Keep it enterprise in tone: no confetti, mascots or cartoon copy.
   - Live deal (Benney, 2026-11-29, from the Octalysis audit). Every move stands: a wrong pick gets the buyer's written reply, the beat closes and the meeting moves on, so no beat is ever asked twice (a missed open also forfeits its pin). Drills grade first-pick accuracy (`firstPickScore`) and pass at the rubric's `core_gate_pass_min` (75); a buyer whose trust runs out walks out of any room, and that fails it. The buyer's posture shows as one word beside "Your move" (`room.json` `posture`), and the feedback sheet says what the buyer heard (`skill.heard`, `room.objection_heard`; 12 words or fewer, never reused). Points are no longer shown: the deal's forecast (Pipeline, Best case, Commit, Closed won in `room.json` `forecast`, computed by `src/lib/forecast.ts`) moves only on verified buyer proof across the path's pillar-signal slots, and only the final review closes it. It shows in the header, on the debrief and against each path in the switcher and Settings. A soft tick, a low note with a short buzz on a miss, and a deal bell when the forecast moves up come from `src/components/sound.ts`, with a Sound switch in Settings. `tests/rubric/live-deal.test.ts` guards this, including no move or buyer line over 35 words.
5. Zero typing. Learners never write free text. The deal room (`src/lib/deal-room.ts`) offers three moves per beat (elite, weak, trap) and runs the chosen line through the buyer simulator, so proof still comes only from buyer turns. A buyer state (trust, risk alarm, urgency) turns traps into objections, shows as a one-word posture, and a buyer with no trust ends the meeting. Elite lines live in each vertical's `talk_tracks`; weak and trap lines live on the skill.
   - Distractors are B-grade, never strawmen: the weak move is polite surface discovery, the trap is a premature pitch. Daily reps play each skill's `curveball` (an executive situation no drill plays), and a miss costs buyer trust.
   - `/` is the front door for every visitor; it never redirects. It is a landing page: one promise, the market shift from then to now, one action. No demos or extra sections (Benney, 2026-11-28). Copy is "Own GTM in the AI era." and "Enter the deal room"; the shift sits on white (no card, Benney rejected a dark one): each old word is struck and the new one rises in gradient; desktop is two columns, headline and CTA left, shift right, with motion only under `prefers-reduced-motion: no-preference` (2026-11-29). `?preview=1` turns on reviewer mode (every pillar open) and `?preview=0` turns it off.
   - Onboarding is two steps (what you sell, who you sell to). The market briefing is the first node of Pillar 01 and the placement check is optional, both reached from the path.
   - Voice boss fights and tap-to-assemble artifacts need a backend or a new interaction and are deferred. The app stays a static export.
6. Authored arcs. A trajectory with `curriculum/arcs/<cluster>__<vertical>.json` plays hand-written scenes instead of the generated room (Agentic Harness x Banking, the Northbridge account, is the reference). One account runs through all four pillars, each pillar brings new buyers and a new commercial problem, and the MEDDPICC ladder climbs from identify to quantify to stress-test to orchestrate.
   - Every option carries its own buyer reply. Elite options carry `evidence` (open beats earn partial, pin beats verbatim). Every wrong option names a failure mode from `curriculum/failure_modes.json`, and may carry a rubric red-flag id.
   - `tests/rubric/arc-quality.test.ts` is the quality gate: no line repeats anywhere in an arc, option lengths stay within 2x, a wrong option is phrased as a question whenever the elite one is, each pillar after the first adds two new speakers, capstones bring a new voice and reuse no drill line, and the elite path scores 100. Write content to pass it; never loosen it to fit content.
   - No end-of-pillar replay, on any trajectory (Benney, 2026-11-26: replaying drill questions is boring and causes churn). A pillar is three drills, then `/recap/[tier]`, then the next pillar. The course closes with one final review (`/review`): eight questions interleaved across the four pillars, drawn from each arc's capstone scenes so they are new situations. The retired `/room/[tier]/boss` route only forwards to the recap; `tests/rubric/path.test.ts` guards this. Capstone scenes in arcs now feed the final review.
   - Learning design follows EdTech evidence, tuned for impact without grind: a worked example opens each pillar (concept card, weak line beside strong, one retrieval check); a missed move stands and the feedback names what the buyer heard or the failure mode (immediate corrective feedback with real consequence); coaching labels fade after tier 2 and tiers 3 to 4 add a fourth option (fading scaffold, desirable difficulty); each pillar ends with a one-screen recap (skills gained, buyer proof won) and moves straight on; missed moves return in daily reps on a 1, 3, 7 day schedule, at most 3 per set and interleaved with skill reps (spaced, interleaved retrieval). Authored sessions score first-try accuracy.
7. Field signals (Benney, 2026-11-29). Real, cited customer proof lives in one registry, `curriculum/field_signals.json`, planned per path by `planForPath` in `src/lib/field-signals.ts` so no card repeats on a path and vendors rotate (Benney, 2026-11-29: one card on every drill caused fatigue). It shows on the briefing's first card, as one card before each drill, and in the searchable `/signals` list. Never in the deal room, never quizzed. A card is a badge and date, a headline of 12 words or fewer, and its source. Every entry is verified against its primary page; `tests/rubric/field-signals.test.ts` and `curriculum:validate` fail on stale, unchecked or future-dated entries. See `docs/field-signals.md`.
8. Layer-specific deals (Benney, 2026-11-29: "the customer scenario is almost identical to the other modules"). Every `cluster__vertical` scenario carries its own `deal` block: committee, veto holder, objections, buyer reveals, talk tracks, rep overrides and Pillar 2 to 4 `tier_overrides`. The vertical file holds only shared identity. Each layer sells a different crux (compute: capacity and unit cost at peak; models: output quality against the firm's own standard; data: the right source, version and permission; harness: replay and evals of agent decisions; vertical agents: the outcome against the human service it replaces). Generic risk themes (zero retention, keys, audit logs, sub-processors, no training) appear only in the one layer where that buyer really asks. `tests/rubric/layer-specificity.test.ts` fails on a deal line copied or lightly reworded (content-word overlap of 60 percent or more, `src/lib/curriculum/similarity.ts`) into another layer, a theme spread across layers, or a line repeated within a path. Author with `pnpm deals:check`, which checks probes, speakers, fact-first wording, length and cross-layer overlap per drill. `pnpm tsx scripts/duplication-audit.ts` reports the numbers.
9. The grader is deterministic in v1. If you add an LLM judge, it must output the same binding shape and pass through `assertEvidenceInvariant`.

## Layout

- `src/lib/` holds pure logic. Keep it free of React and browser APIs so Vitest can run it in Node.
- `src/components/` and `src/app/` hold UI. Import domain data only through `@/lib/...`.
- `src/lib/persistence.ts` is the only module that touches `localStorage`.

## Commands

- Install: `pnpm install`
- Dev server: `pnpm dev`
- Mandatory pre-PR checks, in this order:
  - `pnpm typecheck`
  - `pnpm curriculum:validate`
  - `pnpm test:rubric`
- Full build before merge: `pnpm build`
- All of the above plus the BMAD learnings entry: `pnpm ci:local`
- QA site: `.github/workflows/pages.yml` publishes `main` as a static export (`STATIC_EXPORT=1`) to GitHub Pages. Keep every route statically exportable: no server actions, API routes or server-side `redirect()`, and give dynamic routes `generateStaticParams`.

## BMAD and CI learnings

BMAD Method is installed for Claude Code as project skills in `.claude/skills/` (modules `core-tools` and `method`, pinned in `skills-lock.json`), with its project config in `_bmad/`. Update it with `npx skills update -p -y`, then ask the `bmad` skill to check the install.

Every CI run feeds the next change:

1. CI runs every check even when one fails, then `scripts/ci-learnings.mjs` writes `_bmad-output/ci-learnings/latest.md` (and `.json`): which checks failed, the error lines, the likely cause in this repo, and recent commits. It is posted to the job summary and uploaded as the `bmad-ci-learnings` artifact.
2. Before fixing a red run, read that entry (from the artifact, or run `pnpm ci:local`) and fix from the stated cause. Re-run only the failing check while fixing.
3. Run the `bmad-code-review` skill on the diff before opening a PR.
4. When a feature closes, run the `bmad-retrospective` skill. If a lesson changes how future work is done, add it under "Lessons from CI" below in one line. Keep that list short and delete lessons that stop applying.

## Lessons from CI

- 2026-11-28: progression anchoring on the path. Exactly one node wears the gradient and a "Start" marker; done is green with a check badge, locked is dashed with a padlock badge, and every node keeps its topic icon. Finished and locked pillars fold to one line, a course bar shows pillar progress, and the path scrolls to the current step. `tests/rubric/path.test.ts` checks icons on every trajectory. Folded pillar rows say only number and role with a state symbol; symbols carry state, so never add "Pass X to unlock" style text beside them.

- 2026-11-26: a change to the learner journey must apply to every trajectory, not only the reference arc, and the old route must be retired with a test. Testers often keep a tab open across deploys; `src/components/fresh-build.tsx` reloads a tab when `version.json` shows a newer build, so QA always sees the latest release.

- 2026-11-26: a generic stock reaction pool made buyers answer moves they had not heard ("Good. Nobody has asked us that yet."). Write the buyer's reply next to the move it answers (`rep.replies`), and let `tests/rubric/dialogue.test.ts` catch repeats, echoes and facts used before they are introduced.

- 2026-11-27: on an authored arc, skill credit follows the scenes played (`pathDrillSkillIds`), not the rubric's drill list, or a debrief credits skills the learner never practised ("Economic buyer, proven" after a pain drill). Briefing checks rotate the right answer's slot.
- Every deal-room line is gradable. `tests/rubric/deal-room.test.ts` plays all 480 sessions on the elite path (they must pass with zero red flags) and checks that no weak or trap line earns buyer evidence. When a weak line leaks a partial answer, reword the line rather than the probe.
- A talk track the coach teaches must be gradable. When you edit a skill's `talk_track.strong` or a signal's probes, keep `tests/rubric/skills.test.ts` ("talk tracks the coach teaches") green.
- Playwright `text=Check` also matches labels such as "CHECK 1 OF 3". Use `getByRole('button', { name, exact: true })`.
- 2026-11-28 (CRO audit): shared skill copy leaked one vertical's facts onto every path ("false positives below 2 percent" on a retail brief). Keep skill defaults neutral and put industry lines in `rep_overrides`; `tests/rubric/audit.test.ts` blocks vertical markers in shared copy, strawman distractors, reps that replay a deal-room line, and a Pillar 03 that replays Pillar 01. Pillar-specific buyer lines live in a vertical's `tier_overrides`.
- A link that moves under the pointer on press (`active:translate-*` on the link itself) can swallow the click. Press an inner face instead.
- 2026-11-29: every layer of a vertical used to play the same workload, volume and buyer, so five trajectories felt like one customer flow. Each `cluster__vertical` scenario now has its own workload, volume and committee speaker; `tests/rubric/audit.test.ts` ("one customer flow per trajectory") guards it. A new vertical needs all of this plus its own committee, veto holder and Pillar 03 `tier_overrides`.
- 2026-11-29: deal copy lived per vertical, so 85 percent of room lines repeated across the five layers. Write deal copy per path. Probe forms trip the grader: use "What does X cost you?" (never "What did/do"), and avoid "commit" in seller lines before a volume question (tier 3 `commit_without_forecast`). Seller words must already be in the brief, setup or partial, matched on five letters, so inflections such as stays/stayed miss.
- Grammar in generated scenario copy is checked by eye only. Read a sample of every regenerated pack before committing.

## Conventions

- TypeScript strict mode. Do not add `any`. Prefer Zod parsing at system boundaries.
- Every new rubric rule needs a test in `tests/rubric/`.
- Add curriculum content as JSON first, then update the schema only if the new field needs one.
- Keep copy plain and executive. Use sentence case, and avoid em dashes in UI copy.
- Talk-track copy ships as drafted for the beta. Improve it in the JSON packs, never in components.
