# Game-design rubric

On 2026-11-29 Benney shared an outside PRD that scores the product against ten game-design lenses (Meier, Koster, Schell, Miyamoto, Wright). We kept the lenses and dropped the 1–5 scoring by an AI judge. A judge's scores drift from run to run and need API keys in CI. Each lens we kept is now a check that gives the same answer every time. The gate is `tests/rubric/game-design.test.ts`. Write content to pass it, and never loosen the gate to fit content.

| Lens | Verdict | How it is enforced |
| --- | --- | --- |
| Interesting decisions (Meier, hard gate) | Kept | Distractors are B-grade (`audit.test.ts`), arc options stay within 2x length (`arc-quality.test.ts`). Next: the length and question-mark tells on generated rooms (below). |
| One more turn (Meier) | Kept | A passed room names the next step and links straight to it. The gate walks every path step by step: each step names a new next step until the final review. |
| Feedback parity (Koster, hard gate) | Kept, without gauges | Every pick on every path returns a verdict, a reason, a posture, and on a miss what the buyer heard or the named failure. Numeric gauges and per-tap deltas were rejected as false precision. |
| Heuristic invalidation (Koster) | Kept | Next: no elite line repeats across pillars on a path (below). |
| Interest curve and surprise (Schell) | Kept | The twist beat: on drill 2 of every pillar, someone new cuts in once, past the midpoint, never on the first or last beat, and the person who cut in answers the move. The miss counts in the score. |
| Juice and endogenous value (Schell) | Partly | The posture word, sound, deal bell and forecast already exist. Combos, battlecards and a dossier were rejected as clutter. Judged by eye. |
| World 1-1 (Miyamoto) | Kept | 35 words or fewer before a tap (`live-deal.test.ts`). |
| Kishōtenketsu (Miyamoto) | Kept, through the twist beat | Same gate as the interest curve. |
| Legible failure (Wright, hard gate) | Kept | Repeated traps lose the room on every path within three picks, and the debrief names the move that lost it. A single soft move never fails a room. A 3-strike runway and a recovery lifeline were rejected because the walkout already does that job. |
| Possibility space (Wright) | Rejected | Two winning paths per room would double the content on 30 paths and break deterministic grading. Moves stand, so a recovered run can already pass. |

Also rejected: timers (they test reading speed, not judgment), stakeholder ranking (no single defensible order), a field signal on the recap (fatigue), and phasing that ships one flagship room first (every fix applies to all 30 paths).

## Baseline measured on 2026-11-29 (generated rooms, elite play, 360 drills)

- The elite move is the longest option in 66% of beats (chance is 33%), and it is the only question in 52%. A player can win on form alone.
- 377 elite lines are offered in more than one pillar of the same path, so Pillar 01 habits keep paying off.

Both become gates once the layer-by-layer content rewrite lands, because that rewrite changes the lines being measured.
