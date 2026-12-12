# Art direction: Ink and lamplight

Benney, 2026-12-13: "its squares and lines, what would some elite design and aesthetic feel of a leading gaming
developer add. lets straddle the line between enterprise professionalism and elite art direction across the UX and
user journey."

## The idea in one line

The deal room is a lit set, not a form. One warm key light over the table, a room drawn in faint ink around it, and the
people (our best art) as the stars. Enterprise comes from restraint: paper, ink and one light, no new accent colour.

## What a game studio would bring, and how we keep it enterprise

| Studio craft | What it means here | Enterprise guardrail |
| --- | --- | --- |
| A place, not a panel | The room has a back wall, windows, a city line, a floor. The table is a drawn object with thickness, wood and props. | Drawn in faint ink on paper. Static. Never in front of a seat or a line. |
| Lighting directs the eye | One key light (`COLOR.lamp`) pools on the table; the speaker's side of the table is lit; silent faces cool slightly. | Warm white, never a colour. Posture colours stay small semantic marks. |
| Characters carry the scene | The ink-and-wash portraits grow: 64px arch portrait and a serif name for the speaker, faces (not letters) on phone. | Real roles, never mascots. Names from `castLookup` only. |
| Diegetic objects | Each place has a paper and a glass; yours sits at the near edge. Evidence slips sit on the table. | Props are ink line, under 40px, and dim with the scene. |
| Cards in hand | Your moves rest like held cards and lift into the lamp under the pointer. | No flip, no deal animation, no draw sound. |
| House lights, not grey | On a beat the scene dims its detail (props, grain), never the wood or the light. | Uses the existing attention levels. |

## Rules

1. One light. `COLOR.lamp` is light, not an accent: it fills, glows and shades, never marks a state or a button.
2. Ink for the world, paper for the UI. The room is drawn in `grain`, `tableEdge`, `tableHairline` and `wall`; UI sits on paper.
3. Faces first. Wherever a person is named in the room, their portrait is there too.
4. Static art. Nothing in the backdrop moves; motion stays in `MOTION` and on people and lines only. No filtered element is animated.
5. No linear gradients in CSS (the rainbow gate); light is a radial pool or an SVG gradient inside the drawing.

## Waves

- **A (PR 254, merged): the room.** Lamplit stage, window wall and city line (`RoomBackdrop`), drawn table with edge, grain,
  inlay and a paper and glass at every place, the speaker's side lit, house-lights dim, 64px speaker portrait with a serif
  name, cooled silent faces, faces on the phone strip, cards in hand.
- **B (PR 255, merged): the moments.** Each meeting opens on a title card (`MeetingTitleCard`: the kicker, the meeting in serif,
  the account, the faces in the room) under the lamp for `MOTION.beat.titleCard`, never blocking a tap and skipped under
  reduced motion. The debrief's "How you left the room" shows each buyer as a portrait plate in the light they ended in:
  warm if leaning in, even if open, cool if guarded.
- **C (this PR): the journey.** On the path the next step sits in the lamp (`.path-node-lit`) and the route between steps
  is drawn as a dashed ink line (`.path-route`). Before each meeting the people you will meet are 64px portraits with serif
  names (`TableStrip` preview). Call notes on the Brief are papers from each meeting (`.paper-note`).

Gate: `tests/rubric/art-direction.test.ts`.
