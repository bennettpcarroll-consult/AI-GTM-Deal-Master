# The three-model flywheel: how we improve any part of Deal Master

Dec 13, 2026 · @Benney

Benney, 2026-12-13: "test the 3 models for creative tension ... enough flexibility to take bold changes if you find enough synergy ... turn the flywheel onto all parts of the platform and get a truly collaborative approach to unlock opportunities beyond the confines of just one LLM."

This page is the way of working. Each round's task lives beside it as `docs/flywheel/round-<N>.md`. It replaces the two loops that ran on their own until now: the UX teardown rounds (`docs/ux/flywheel.md`, R1 to R3) and the 10x audit runs (`docs/qa/10x/`, Rounds 1 to 6). Rounds are numbered once, across both: Round 7 is the first three-model round.

## 1. Why three models

One model reviewing its own work converges on its own taste. Two reviewers found more, but they mostly agreed on the safe middle. Three models with different lanes, sealed from each other, give us three things one cannot:

- **Coverage.** Each model sees what its lane shows it: live play, the code, or the whole history of decisions.
- **Signal.** When two or three models reach the same finding without seeing each other, it is probably real. Independence is what makes agreement worth anything.
- **Tension.** When they disagree, the disagreement is the interesting part. A bold idea that one model files and the other two would kill gets argued in the open, not lost.

The goal is not consensus. The goal is a product no single model would have designed.

## 2. Roles and lanes

| Reviewer | Model | Sees | Lane | Personas it leads |
| --- | --- | --- | --- | --- |
| A | Grok (Benney runs it) | The live site only, plus the web | **Play it and measure it.** The market, the culture of 2026 AI selling, what a seller would share, what feels dated, the contrarian read | P1, P5, P6, P9 |
| B | Antigravity (Gemini, Benney runs it) | The repo, the screen pack, the live site | **Take it apart.** How the systems connect, where they contradict, what the code already holds that the screen doesn't use, game and narrative craft | P2, P4, P7, P8 |
| C | Claude (this project) | Everything, including every past decision | **Sealed read, then synthesis and build.** Writes its own read before seeing the others, then reconciles all three, checks claims in code, builds | P3, P7, P8, P9 |

Any model may file in any dimension. The lane says what each must cover, not what it may not touch.

From Round 12 (Benney, 2026-12-14) a round may run with two reviewers, Grok (A) and Claude (C), when Antigravity sits out. Claude then also takes B's lane (the repo and the systems) in its sealed read. With two, a finding both file is 2 of 2 and is built first; one of two is weighed on its evidence.

## 3. The loop (one round)

| Step | Who | Output |
| --- | --- | --- |
| 1. Pick the surface and the question | Benney with Claude | A row in the surface registry (section 8) and one sentence: what would 10x look like here |
| 2. Capture | Claude | Screen pack from a local static build of `main`: `pnpm qa:pack http://localhost:4173 <dir>` for the platform, `node docs/ux/tools/capture.cjs` for deep room states. Copied to project files `flywheel-r<N>/screen-pack/` |
| 3. Write the task | Claude | `docs/flywheel/round-<N>.md`: one self-contained page both outside models can take pasted. Shared blocks (framework, guardrails, routes, return schema) are generated: run `pnpm qa:briefs` |
| 4. Seal Claude's read | Claude | Project files `flywheel-r<N>-claude-sealed/`, never in the repo, written before either outside read arrives. Same return format, reviewer `C` |
| 5. Two outside reads | Benney runs Grok and Antigravity | `docs/flywheel/round-<N>-grok.md` and `round-<N>-antigravity.md`. Neither sees the other or Claude's |
| 6. Intake | Claude | `pnpm qa:intake --round <N> --pack <dir> grok.md antigravity.md claude-sealed.md`: voids rows without evidence, flags re-proposed decisions, clusters across all three and counts how many models filed each cluster |
| 7. Synthesis | Claude | `docs/flywheel/round-<N>-synthesis.md`: the convergence matrix (section 5), every claim checked in code, a verdict per cluster, the bets ranked, and at most three decisions for Benney on one card |
| 8. Build in waves | Claude | One PR per wave, each with a gate in `tests/rubric/` and a `HANDOFF.md` row; merge when `verify` is green |
| 9. Re-score and score the models | Claude | The After column, the measures, what is still open; `pnpm qa:intake --score` adds each model's adopt rate to `docs/qa/10x/scoreboard.json`. Open items seed step 1 of the next round |

## 4. Tension rules

1. **The seal.** Claude's read is written and saved before either outside read arrives. Outside models never see each other's reads. Agreement only counts if it was independent.
2. **Bold is the default.** Each model files at least three bets (section 6). A round with no bets has failed its brief, however tidy its fixes.
3. **Kill a darling.** Each model names one thing on screen today that should go, and what it frees.
4. **Steelman the other side.** Each model writes the strongest case against its own top bet. A bet that survives its own steelman is worth a trial.
5. **Predict the blind spot.** Each model names what it expects the other two to miss. This is the cheapest way to find the lane gaps.
6. **Evidence or it didn't happen.** Every finding cites a screen, a live URL or a measured metric. Claims are reproduced before they are adopted.
7. **Disagreement is data.** When models disagree, the synthesis names both sides and why one wins. Nothing is averaged.

## 5. Convergence matrix: what licenses what

| Filed by | Fix or upgrade | Bet | Reverses a guardrail |
| --- | --- | --- | --- |
| 1 of 3 | Considered on its merits; adopted when the evidence holds | Queued unless the synergy is exceptional; Claude may prototype it | One challenge card to Benney at most, with the trial |
| 2 of 3, independently | Adopted unless the code disproves it | **Licensed to build boldly**: the trial ships in the next waves | Goes to Benney with the trial already prototyped |
| 3 of 3 | Built first | Built first, at full scope on every path | Goes to Benney as the round's lead decision |

Independent means filed in a sealed read. Clusters are matched by the intake on surface, dimension and words; Claude also marks thematic convergence by hand in the synthesis (two bets on the same idea phrased differently count as converged, and the synthesis says why).

Bold changes still pass the build bar: tokens only, every path, a gate in CI, `verify` green. Bold means scope and ambition, not skipping the checks.

## 6. Bets: the lane for platform moves

A bet is a finding with `kind: "bet"` and a `bet` object:

- `thesis`: what changes and why it unlocks more than one screen (at most 40 words).
- `synergy`: which systems already on the platform it connects, so the cost is lower than it looks (at most 40 words).
- `trial`: the smallest build that would settle it (at most 40 words).
- `kill_metric`: the number that would tell us to drop it (at most 25 words).

A bet may cross a guardrail. If it does, it sets `guardrail: "challenge:Gxx"` and `challenge_case`, and it goes to Benney as one decision with the trial pre-built. Claude never reverses a guardrail on its own, however many models agree.

## 7. The bar every model scores against

The dimensions (D1 to D10), personas (P1 to P9), guardrails (G01 to G17), the polish check, the return schema and the adopt rules are one shared framework: `docs/qa/10x/framework.md`. Every round task embeds it, generated, so the three models score against one bar. Edit it there, then run `pnpm qa:briefs`. `tests/rubric/qa-10x.test.ts` fails if a round task drifts from it.

D10, aliveness and engagement, was added for the three-model flywheel: does the room feel like people are in it, and would you come back tomorrow without being nagged.

## 8. Surface registry: where the flywheel can turn

Every part of the platform is a surface the flywheel can take on. A round picks one or two, and says the question.

| Surface | Routes or home | Lead lanes | Pack |
| --- | --- | --- | --- |
| Front door | `/`, `/start`, `/connect` | A (market, first five minutes), B (craft) | `qa:pack` landing and start |
| Path and progression | `/path`, `/concept/[tier]`, `/recap/[tier]`, `/review` | A, C (learning design) | `qa:pack` path, concept |
| The deal room | `/room/[tier]/[mode]` | all three | `capture.cjs` deep states, three paths |
| Debrief and Deal Book | the room's debrief, `/brief` call notes | B, C | `capture.cjs` debrief |
| Brief hub | `/brief`, `/brief/pitch`, `/brief/rivals` | A (accuracy), B | `qa:pack` brief |
| Daily habit | `/skills`, `/reps`, `/signals` | A (would I come back), C | `qa:pack` skills, signals |
| Growth loops | `/challenge`, the deal memo, shared links | A (P9) | live site |
| Content and curriculum | `curriculum/`, dialogue, field signals | B (repo), C | repo |
| Art and motion | every surface; `docs/art-direction.md` | B, C | both packs |
| Speed and access | every route | A (measured) | PageSpeed, axe |
| Company and interview rooms | company seats, case rooms | A (market truth), C | live site |
| How we build | CI gates, agent docs, this loop | C, B | repo |

## 9. Cadence and scoreboard

- One round per build cycle: a round's waves ship, the re-score seeds the next round's question.
- The scoreboard (`docs/qa/10x/scoreboard.json`) keeps each model's adopt rate and void rate per round. Synthesis also records, per model, the bets that shipped and the convergences it was part of. Over rounds this shows which model is strongest in which lane, and the lanes are re-cut to match.
- A model whose void rate stays above 10% gets a tighter task next round, not a louder one.

## 10. Where things live

| What | Where |
| --- | --- |
| This way of working | `docs/flywheel/README.md` |
| A round's task (paste into Grok and Antigravity) | `docs/flywheel/round-<N>.md` |
| Outside reads | `docs/flywheel/round-<N>-grok.md`, `round-<N>-antigravity.md` |
| Claude's sealed read | project files `flywheel-r<N>-claude-sealed/` (committed to the repo only at synthesis) |
| Synthesis | `docs/flywheel/round-<N>-synthesis.md` |
| Shared framework, guardrails, schema | `docs/qa/10x/framework.md`, `guardrails.json`; intake in `pnpm qa:intake` |
| Earlier rounds | UX R1 to R3 in `docs/ux-teardown-r*.md`; 10x Rounds 1 to 6 in `docs/qa/` |
