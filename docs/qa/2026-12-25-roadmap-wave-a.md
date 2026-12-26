# Outside roadmap, wave A (2026-12-25)

Benney shared a "2x to 3x" roadmap written by Grok from the repo at f470a30. Every wave A claim was checked in code on `main`, then swept across all 87 playable paths. Waves B to D were checked but not built: they wait for Benney.

## Wave A verdicts

| Claim | Verdict | What was true, and what changed |
| --- | --- | --- |
| One signer: NAB says CFO, the room says Katrin (CRO) | adapt | The clash was real on all 11 authored deals, but the proposed fix was wrong: in meeting 10 the buyers say the CFO signs the term. The money named that signer eight meetings early. It now says who signs over the limit (`over_limit`), and names the term's signer once a buyer has (`term_says`) |
| 9 paths brief you for someone not in meeting 1 | adopt | Exactly 9. The Brief now lists the seated table on every path |
| NAB seats a silent CIO in meeting 1 | adopt | True of all 11 authored deals. Nobody sits in before the meeting that introduces them. Six one-buyer scenes keep one colleague, so a table is never one person alone (`EARLY_MAX`) |
| The generated scenario leaks under authored deals | adopt | Not where the roadmap looked. The deal picker priced 9 of 11 deals on the wrong share, the Brief linked people who are not in the deal, and the mutual plan was asked by the generated champion |
| Partial replies vanish under a brisk pace | adopt | Every reply that is not a miss now holds for its full reading time |
| "Verified" beside the board's words | adopt | Debrief, room, deal sheet, header, settings and onboarding use the board's words |
| Phone action below the first view | adopt | Deal page button was 1,115 px down an 844 px screen. Docked on both screens and checked by `scripts/phone-check.cjs` at 375 and 390 px |
| `HANDOFF.md` lists a finished speed item | adopt | Removed |

One assertion in `deal-truth.test.ts` looked for the word "Confirmed" in the debrief source. It is replaced by a stricter check that the debrief shows the board's own word for each level.

## Waves B to D and the six ideas, checked

| Claim | Checked |
| --- | --- |
| The huddle pick never changes the meeting | True. `setUpRoom` has no input for it: it shows as a chip and in the opening line only. **Built 2026-12-26** (`choices-count.test.ts`) |
| Most meetings seat a silent buyer | True: 908 of 1,044 after this wave. **Built 2026-12-26:** one of them can object |
| A retry shows the same choices reordered | True. The opener changes, the options do not. New options for every beat would be a large writing job |
| The after-scene runs in one meeting | True, but it is not only wiring: its lines are written for that one account and its four people |
| The debrief never says what a miss cost in weeks | True. The calendar already counts it (`WEEKS`). **Built 2026-12-26** |
| Skills and debrief are not linked | Mostly built already: the debrief names the module for the meeting (`moduleOutcome`) |
| Turn `/deal` into a manager coaching page | Conflicts with Benney's 2026-12-22 decision that Dealmaster is for practising alone |
