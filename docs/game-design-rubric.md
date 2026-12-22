# Game-design rubric

On 2026-11-29 Benney shared an outside PRD that scores the product against ten game-design lenses (Meier, Koster, Schell, Miyamoto, Wright). We kept the lenses and dropped the 1–5 scoring by an AI judge. A judge's scores drift from run to run and need API keys in CI. Each lens we kept is now a check that gives the same answer every time. The gate is `tests/rubric/game-design.test.ts`. Write content to pass it, and never loosen the gate to fit content.

| Lens | Verdict | How it is enforced |
| --- | --- | --- |
| Interesting decisions (Meier, hard gate) | Kept | No form tell: on every path, the elite move is never the only question, options stay within 2x length, and no length rule (longest, shortest, in between) finds the elite move in more than half the beats. Distractors stay B-grade (`audit.test.ts`). |
| One more turn (Meier) | Kept | A passed room names the next step and links straight to it. The gate walks every path step by step: each step names a new next step until the final review. |
| Feedback parity (Koster, hard gate) | Kept, without gauges | Every pick on every path returns a verdict, a reason, a posture, and on a miss what the buyer heard or the named failure. Numeric gauges and per-tap deltas were rejected as false precision. |
| Heuristic invalidation (Koster) | Kept | No winning line is offered in two pillars of a path. A skill practised in two pillars plays the later pillar's own lines (`tiers` on the skill). Pillar 04's multi-year case no longer replays Pillar 02's business case or Pillar 03's commit ramp. |
| Interest curve and surprise (Schell) | Kept | The twist beat, written for all 30 paths x 4 pillars (`interrupts` in the deal's own scenario or arc file): on one drill (picked per deal) of every pillar, someone new cuts in once, past the midpoint, never on the first or last beat, and the person who cut in answers the move. The miss counts in the score. |
| Juice and endogenous value (Schell) | Partly | The posture word, sound, deal bell and forecast already exist. Combos, battlecards and a dossier were rejected as clutter. Judged by eye. |
| Red-flag spotter (PRD) | Adapted as "Catch the line" | On every interrupt, tap the one sentence that puts the deal at risk, then answer it. No timer, zero typing, and no score: it trains listening and never moves a grade. Each interrupt has a decoy sentence that makes a claim, and no position or length rule finds the risk in more than 60% of the 120 interrupts. |
| World 1-1 (Miyamoto) | Kept | 35 words or fewer before a tap (`live-deal.test.ts`). |
| Kishōtenketsu (Miyamoto) | Kept, through the twist beat | Same gate as the interest curve. |
| Legible failure (Wright, hard gate) | Kept | Repeated traps lose the room on every path within three picks, and the debrief names the move that lost it. A single soft move never fails a room. A 3-strike runway and a recovery lifeline were rejected because the walkout already does that job. |
| Possibility space (Wright) | Rejected | Two winning paths per room would double the content on 30 paths and break deterministic grading. Moves stand, so a recovered run can already pass. |

Also rejected: timers (they test reading speed, not judgment), stakeholder ranking (no single defensible order), a field signal on the recap (fatigue), and phasing that ships one flagship room first (every fix applies to all 30 paths).

## Form tells, before and after (2026-11-29, elite play over 2,064 drill beats on 30 paths)

| Tell | Before | After |
| --- | --- | --- |
| Elite is the only question | 52% | 0% |
| Elite is the longest option | 66% (50% after the layer rewrite) | 29% |
| Elite is the shortest option | not measured | 35% |
| Options more than 2x apart | 281 beats | 0 |
| Northbridge arc: elite is the longest | 75 of 79 beats | 22 of 79 |

The fix was in the wrong moves, not the right ones. Skill-level weak and trap lines are now questions whenever the elite move asks one, and they vary in length so they no longer bracket the elite move. In the Northbridge arc, one distractor per beat gained a specific, defensible detail.

Cross-pillar winning lines: 87 repeats (business case and the commit ramp replayed in Pillar 04) down to 0.
