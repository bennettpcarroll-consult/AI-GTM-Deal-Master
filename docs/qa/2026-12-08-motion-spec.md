# 2026-12-08 · Outside "10x Visual, Motion & Asset" spec (Gemini)

Benney: "bring the platform more to life ... critically engage with the upgrades and figure out how we seamlessly integrate these at the system level." Input is outside, filtered per `docs/qa-method.md`: every claim checked against the repo before building.

## Finding: most of it already ships

| Spec item | In the repo today |
| --- | --- |
| Motion tokens, ease, durations | `MOTION` in `tokens.ts` (PR 60), Tailwind built from it, gated in `design-system.test.ts` |
| `MotionConfig reducedMotion` | Global `prefers-reduced-motion` rule in `globals.css`; the reveal halves dwells |
| 400/500 weight cap | Gated (`design-system.test.ts`, Spec v3) |
| `validate:cast`, 72 portraits | `public/avatars/cast-01..84.webp`, `scripts/validate-cast.ts` in `prebuild` |
| Portrait ring by sentiment, veto recoil | Posture (`portrait-leaning`, `portrait-guarded`), `animate-guarded-shake` (PR 31, PR 77) |
| MEDDPICC lock-in rail | Live signals pill, verified quotes dock and pop (PR 195, `QuoteDock`) |
| "Weighing response" pulse | `ThinkingBubble`, paced by `MOTION.beat.thinking` |
| `B` war-room drawer | `BriefSheet` on B with Account, Pitch, Rivals (PR 198) |
| Option stagger, keys 1/2/3 | Moves stagger by `beat.stagger`; keys bound in the room |
| Trophy plaques | `DealTrophyPlaque`, `public/awards/*` |
| Sound | `src/components/sound.ts`, Sound switch in Settings (PR 31) |
| Pillar names | Already "Deal Inspector" etc. on the path |
| Rival tab truncation (`OpenAI` → `Ope...`) | Not reproduced: rival tabs have no `truncate` |

## Verdicts

| # | Item | Verdict | Why |
| --- | --- | --- | --- |
| 1 | 82-asset zip (portraits, plaques, stack emblems, backdrop) | Skip for now | Zip not supplied. Portraits already exist; raster plaques on Skills are banned by the Spec v3 gate. Never fabricate assets. |
| 2 | `EDITORIAL_SURFACES` (alabaster, obsidian, champagne gold, `#111827` CTA) | Skip | Second palette beside `COLOR`; solid ink CTA was rejected in PR 184; the gradient is the one action. |
| 3 | `framer-motion` + spring presets | Adapt | Same feel from CSS tokens: no library weight on the static export, one source (`MOTION.choreo`). Gate bans animation libraries. |
| 4 | Hero rewrite (asymmetric grid, CISO/APRA demo, eyebrow, metadata row) | Skip | Landing v5 and the Klarna hero room (PR 193) are Benney's picks; more words on the front door. |
| 5 | Value strip 01/02/03 | Skip | The why timeline already does it. |
| 6 | `/start` 5×6 matrix crosshair, stack emblems, `layoutId` handoff | Skip | `/start` is a two-step flow, not a matrix. |
| 7 | Keycap physics, dim unselected | Adapt | `.keycap` + press give on every action; ink fill on pick. No dimming: it hides the options the learner is weighing. |
| 8 | Answer feedback motion | Adopt (new) | Right lifts, wrong nudges, key fills green or red, on every quiz on every path. |
| 9 | Contextual "Checking APRA CPS 234..." labels | Skip | Text bloat; the thinking bubble already paces the reply. |
| 10 | Drawer offsets the room (`x: -16, scale: 0.985`) | Skip | Moves the reading surface for no information. |
| 11 | Choreographed debrief reveal | Adopt | Debrief and recap bands, the metric strip and room temperature now cascade from tokens. |
| 12 | Screen-to-screen transition | Adopt (new) | Hubs hard-cut between tabs. Each screen fades in once, opacity only. |
| 13 | Silent committee whispers | Skip | Adds text per turn; presences already show who is in play. |
| 14 | Deal autopsy waveform + counterfactual ghost | Skip | Gauges rejected (game-design rubric); the debrief already names the move that lost the room and folds the elite move. |
| 15 | New Web Audio synth | Skip | Exists. |
| 16 | `validate:cast` / `design-system.test` in CI | Already | Both run in CI today. |

## Shipped (this PR)

`MOTION.choreo` (press, cascadeMax), Tailwind `scale-press`, `enter`, `land`, `nudge`, the `.cascade` component built from tokens, `.keycap`, press on every `.btn-*` and `.choice`, screen fade in AppShell, cascades on briefing, Brief, Rivals, signals, debrief and recap. Reduced motion drops durations, delays and the press.

Gate: `tests/rubric/motion.test.ts` (no animation library, press on every action, answer landing, one keycap, opacity-only screen fade, no hand-written delays, reduced-motion collapse, `transition-all` ratchet at 9).

## Open

If Benney supplies the zip: review each asset by eye first, then only stack emblems are a candidate (setup and the market briefing), behind the Spec v3 raster rule.
