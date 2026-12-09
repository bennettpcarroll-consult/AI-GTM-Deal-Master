# 2026-12-09 · Outside "End-to-end UX/UI, brand and motion blueprint" (Gemini)

This is the third outside doc in two days. It follows `2026-12-08-motion-spec.md` (PR 209) and `2026-12-09-trophy-cabinet.md` (PR 210). I checked each claim against the repo and a local static build. Rulings from those two ledgers stand.

## Real, fixed (PR in this branch)

| Finding | Verified | Fix |
| --- | --- | --- |
| Purple in the room | The room drew its kicker, goal pill, Catch the line and fail score in the layer's category colour. On Agentic Harness that is indigo. | The room is neutral: ink on deep. Layer colour stays identity on the market briefing and Competition. |
| Top bar changes on Enter the room | The setup bar had a coloured kicker and "Deal setup". The live bar adds Brief and the speed, coach and sound controls. | One bar: the same kicker, Brief and controls from setup to the last turn. On phones "Deal setup" holds the tracker's slot. |
| Progress segments don't match the counter | The Pillar 01 header showed four course segments beside "0/5" steps. | One segment per step of that pillar, so the bar and its count agree. The progress beat still fills the new segment. |
| `/competition` URL drift | Rivals lived at `/competition` under Brief › Rivals. | Moved to `/brief/rivals`. `/competition` forwards there. |
| "Own the narrative" said twice | It appeared on Pitch and again on Rivals. | It's said once, on Pitch. |
| Skills hides unearned skills | An open family listed only skills already reached. | Every skill shows: proven gets a tick, reached gets a ring, not yet reached gets a dashed ring. There's no added text. |

Gate: `tests/rubric/blueprint.test.ts`. `brief.test.ts` now checks the narrative is on Pitch only and that `/competition` forwards.

## Tried and dropped

| Item | Why |
| --- | --- |
| Layer trophies on `/start` step 1 | Built and checked at 1440. At 44px inside the 48px tile they read as grey smudges, and the glyphs were clearer. Trophies stay where they're legible (Skills, 64px and up). |

## Not adopted

| Item | Why |
| --- | --- |
| Solid black CTAs, no gradient | Rejected in PR 184. The gradient is the one action per view. Each view already has a single gradient button. |
| New monogram logo | Benney picked "Quota" (PR 59). |
| Weight cap, 600/700 headings | Already gated. The claim is false. |
| framer-motion springs, `layoutId` glides, cadence hairline, veto pulse, sentiment ripples, canvas recess on drawer | Same rulings as PR 209. Motion is one CSS vocabulary. |
| Mono font for telemetry, warm alabaster canvas, new hex palette | These would be a second palette and type system beside `tokens.ts`. |
| Hero rewrite, arena icons, bento cup on the landing | Benney's landing v5 has no arena or bento. That claim describes another page. |
| StanceBadge primitive | `VetoBadge` and posture already do this, and they're gated. |
| Streak flame removal | The streak is Benney's performance mechanic. |
| Dossier "3-second scan" strip on Account | It would repeat the situation, veto and rival already at the top of Account. Revisit only with a content pass. |
| Rival tab truncation | Not reproduced: tabs don't truncate. |
| President's Club rule line, wizard breadcrumb, stakeholder expand-on-tap | Each adds words, and the brief owns people detail. |
| Settings mini trophies | Too small to read (see the `/start` test above). |
