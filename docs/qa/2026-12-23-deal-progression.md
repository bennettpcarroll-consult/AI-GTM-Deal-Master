# Deal progression audit (2026-12-23)

Benney asked for a system-level audit of how deals progress, made part of standing QA, and for an end to "we have twenty minutes" openings. An outside audit (Grok, live site, no code access) was the lead list. Every finding was checked in code, then swept across all 87 playable paths and their 12 meetings.

## Why QA missed the openers

Every dialogue gate read one deal at a time. The opener was one stock skill line, so it never repeated inside a deal and always passed. `tests/rubric/deal-progression.test.ts` now reads each deal as one story and reads every deal beside the others.

## Verdicts

| Finding | Verdict | What was true, and what changed |
| --- | --- | --- |
| Benney: every deal opens on "twenty minutes" | adopt | True on all generated deals. Meetings 1, 4 and 10 now open in each account's own words. A clock survives only where a buyer really has to leave mid-meeting |
| P0-1 People at the table spoken of as absent | adopt | In 179 of 1,044 meetings somebody is spoken of as absent. Someone with no line who is talked about holds no chair (`src/lib/attendance.ts`); the table seats at most five |
| P0-2 Brief and room disagree | adopt | Authored deals borrowed the brief of the generated deal under them. Each of the 11 now states its own situation, veto, signer and volume holder (`account.signing`) |
| P0-3 Nobody can say who signs | adopt | The signer was guessed by comparing the price with a limit. A 3-year term now has one stated signer per account (`term_signer`), and buyer lines that named another were rewritten |
| P0-4 Desk approves an unqualified deal | adopt | The desk now says "Sized" until the deal clears its gates, and names what is still open. "Approved" needs the procurement stage |
| P1-1 One buyer, two names | adopt | Northbridge names did not match the faces. Ten people renamed to the painted cast |
| P1-2 The committee moves as a block | adopt | Mood was one number for the room. A miss cools who it answered; a strong move warms them and whoever trusts them |
| P1-3 Strong replies vanish too fast | adopt | A strong move's reply now holds as long as proof does |
| P1-4 Buyers forget they walked out | adopt | A meeting held again opens on how the last one ended, and those left cold start guarded |
| P1-5 "Verified" and "Claimed" for one proof | adopt | Proof levels now read "Said once", "Confirmed twice", "Dated step" |
| P1-6 Different deals share a script | adopt | Openings, replies and interrupts fixed. The 23 stock skill lines said in most accounts were rewritten in a follow-up: 57 accounts, each in its own words. No line is now said in more than 22 accounts (`SHARED_BY_MAX`) |
| P1-7 Phone: next step off screen | queue | A layout question on the path and huddle, outside deal progression |
| P1-8 Coaching for the wrong meeting | adopt | "Next time" now comes from what the next meeting is there to win |
| P1-9 Misleading labels on phone moves | adapt | The labels were keyword guesses and are gone at every width. Brief and Team on phones stay as designed |
| P1-10 Eight clicks to the first buyer | queue | An onboarding choice for Benney, not a defect |
| P2-1 A slip shown in green | adopt | A forecast that falls uses the risk colour |
| P2-2 A lost meeting all red | adopt | The bar shows each move by its own result |
| P2-3 The Brief tip lingers | adopt | It leaves on the next move |
| P2-4 Internal politics in the client email | adopt | Champion, signer, rival and decision signals stay on our side of the email; "Simulated" sits outside the copied text |
| P2-5 A quote cut to "Yes." | adopt | A quote is cut only where it still says something |
| P2-6 Veto tip with no veto holder seated | adopt | The tip no longer promises a badge |
| P2-7 Small secondary buttons | adopt | Follow-up and Share are full tap height |
| P2-8 The speech card covers nameplates | adopt | The "Not in this room" note pushed the card up over them; it now sits beside the card |

## Also found

- On a phone the first-run tip pushed the buyer's first line off the top. It no longer shows there, and generated openings are at most 27 words.

## Known limits

- A long opening on a repeated meeting can still tuck its first line under the phone header; it scrolls into view.
- Progression checks read the scripted play of each path, not every mix of moves.
