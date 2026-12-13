# UX flywheel: one loop per round

**Superseded (2026-12-13) by the three-model flywheel, `docs/flywheel/README.md`.** Rounds are now numbered once across UX and 10x runs; Round 7 is the first three-model round and folds in the unrun Round 3 prompt's hypotheses.

Benney, 2026-12-13: "keep this same energy and build a flywheel." Each round runs the same loop, and its output becomes the next round's input.

| Step | Who | Output |
| --- | --- | --- |
| 1. Build the latest `main` as a static export and capture the screen pack | Claude | `node docs/ux/tools/capture.cjs <viewport> <route> <tag> <round> [layer]` from a local static build on :4173 (`?preview=1` opens a locked drill). Pack to project files `ux-teardown-r<N>/screen-pack/` |
| 2. Write the round's prompt | Claude | `docs/ux-teardown-r<N>.md`, built from the last round's open items (its output doc, section J) |
| 3. Write Claude's own read, sealed | Claude | project files `ux-teardown-r<N>-claude-sealed/`, never in the repo, so the second reviewer cannot see it |
| 4. Second opinion | Benney runs Antigravity on the prompt | `docs/ux-teardown-r<N>-antigravity.md` |
| 5. Synthesis | Claude | Commit both reads; section I of `docs/ux-teardown-r<N>-output.md`: claims checked in code, adopt/adapt/queue/reject per item, the plan in waves. Decisions that change a rule go to Benney |
| 6. Build in waves | Claude | One PR per wave, each with a gate in `tests/rubric/attention.test.ts` and a `HANDOFF.md` row; merge when `verify` is green |
| 7. Re-score | Claude | Section J of the output doc: the After column, the measures, and what is still open. Open items seed step 2 of the next round |

Rules that hold every round:

- Agreement between the two reads only counts if it was independent, so the seal in step 3 matters.
- A finding needs evidence: a capture, a selector or a measured value. Claims are checked in code before they are adopted (Round 2 caught a reviewer's "show the board on desktop" that would have spread an answer tell).
- Keep IDs stable inside a round and prefix them by round from Round 3 on (`R3-T01`), so two reads never collide.
- The re-score is honest: a beat that did not move says so.

Rounds so far: R1 (readable) `docs/ux-teardown-r1*.md`; R2 (alive, real, useful) `docs/ux-teardown-r2*.md`; R3 (run the deal, not the drill) `docs/ux-teardown-r3.md`.
