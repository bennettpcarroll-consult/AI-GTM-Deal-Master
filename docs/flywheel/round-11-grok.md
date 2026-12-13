# Round 11, Reviewer A (Grok)

Intake copy: one scorecard line trimmed to the 25-word limit (meaning unchanged). Screens in project files `flywheel-r11/grok-screens/`.

## Verdict
Benney is right, and the stopwatch proves it. My line stayed 398ms, the 17-word reply got 1.1s before Continue (it needs 4.1s at 250 wpm), then "Strong." landed and the next question snapped in 51ms. Seven times a meeting.

## One exchange
Turn 1: tap 7ms; my line 68–466ms; reply 518ms; Continue 1616ms; "Strong." 1668ms; next options 51ms after Continue. Turns 2–4: reply dwell 1.05, 1.63, 1.66s for 15, 18, 18 words. The phone matched within 20ms.

## Where the quiz comes from
Erasure, the verdict chip and Continue, after every move. Oxenfree lets lines overlap and never asks you to confirm. Disco Elysium keeps your words in the log the speaker answers. A real discovery call has a beat before the reply, none after. Catch the line already flows without Continue.

## The handoff
The title card sits 1.28s over a room already painted; the goal line double-exposes the buyer's quote. A CISO the huddle never named enters 9ms after Continue.

## The miss
On the trap, "guarded" and Continue land at 1128ms, "Flagged. −10% floor" at 1184ms: 544ms of reply before the grade. No repair move; four misses and every seat goes "Gone" at move 4. The weak debrief says "7 of 7" and "0 of 4 strong".

## The so what
A 44px headline beside a 64px stat, then 14px over 16px over 14px. Right column: 88 words strong, 69 weak, all 14px. The buyer line I won is buried in the email.

## The return trip
1/3 at 1440 and 390. "Last meeting:" repeats the debrief subtitle; Stage stays "Pipeline" after two perfect meetings and a walkout. The promised CISO is missing from the next huddle; meeting 3 calls verified signals "still open".

## Bets ranked
1. R11-A-001: remove Continue; the next speaker answers on reading time.
2. R11-A-002: your line stays above the reply.
3. R11-A-003: debrief leads with the buyer line you won.
4. R11-A-004: Deal page says what just happened, then what's next.

## Kill a darling
R11-A-005: retire the one-word verdict chip. The posture word already said it.

## Steelman against my top bet
Continue is the player's breath. Auto-advance punishes slow readers and second-language sellers, and a player rereading the buyer loses the moment. A conversation that moves without you can feel like being talked over.

## What the other two will miss
Antigravity: the 54ms gap between "guarded" and "Flagged." shows only in a millisecond log.
Claude: "Gemma joins the next meeting" after Gemma sat in both meetings.

## Tests for the conversation
After any move, your line is still readable when the buyer's reply finishes.
No reply leaves before its 250 wpm reading time, and no Continue or verdict word appears between moves.
On the Deal page after a meeting, a player can say who moved and who joins next within five seconds.

```json
{
  "reviewer": "A",
  "round": 11,
  "site": "https://dealmaster.tech",
  "date": "2026-12-13",
  "scorecard": [
    {
      "surface": "/room/[tier]/[mode]",
      "dimension": "D2",
      "score": 2.5,
      "why": "Your line is erased after 362 to 544ms; 15 to 18-word replies get 1.05 to 1.66s; the next question snaps in 51 to 85ms.",
      "benchmark": "Oxenfree: lines overlap and the next speaker enters on the breath"
    },
    {
      "surface": "/room/[tier]/[mode]",
      "dimension": "D3",
      "score": 3,
      "why": "One stage line at a time is clear, but the verdict chip, posture word and coach line all land in one 54ms frame.",
      "benchmark": "Disco Elysium: one scrolling column, nothing competes with the line"
    },
    {
      "surface": "/room/[tier]/[mode]",
      "dimension": "D6",
      "score": 3.5,
      "why": "Keys 1 to 3 and Enter work throughout; Catch the line flows straight into the next move without Continue.",
      "benchmark": "Duolingo: one action, never a question of what next"
    },
    {
      "surface": "/room/[tier]/[mode]",
      "dimension": "D9",
      "score": 3,
      "why": "Clean, but the title card double-exposes over the room's opening line and options for 1.28s.",
      "benchmark": "Apple Fitness+: scene changes never double-expose"
    },
    {
      "surface": "/room/[tier]/[mode]",
      "dimension": "D10",
      "score": 2.5,
      "why": "Posture words move and a CISO walks in mid-meeting, but every exchange ends on Strong. plus Continue, so it reads as a quiz.",
      "benchmark": "A real enterprise discovery call: the buyer keeps talking"
    },
    {
      "surface": "/room/[tier]/[mode]#debrief",
      "dimension": "D2",
      "score": 2.5,
      "why": "Debrief appears in a hard cut after See your debrief; no beat carries the room's last line into the result.",
      "benchmark": "Hades: the death screen carries the last line across"
    },
    {
      "surface": "/room/[tier]/[mode]#debrief",
      "dimension": "D3",
      "score": 2,
      "why": "44px headline and 64px stat compete; 14px label over 16px value over 14px caption; 88-word 14px right column.",
      "benchmark": "Stripe receipt: one number, one sentence, detail on demand"
    },
    {
      "surface": "/room/[tier]/[mode]#debrief",
      "dimension": "D6",
      "score": 3,
      "why": "Continue is clear, but the next-step line names a CISO who is not in the next huddle.",
      "benchmark": "Linear: the next action always names the real next thing"
    },
    {
      "surface": "/room/[tier]/[mode]#debrief",
      "dimension": "D9",
      "score": 3,
      "why": "Tidy cards and portraits; the weak debrief says 7 of 7 in the header and 0 of 4 strong below.",
      "benchmark": "Things 3: every number agrees with every other"
    },
    {
      "surface": "/room/[tier]/[mode]#debrief",
      "dimension": "D10",
      "score": 2,
      "why": "The win is a percentage, not the buyer's words; the line that earned it sits in a 14px email.",
      "benchmark": "Apple Fitness+: the summary leads with your one best moment"
    },
    {
      "surface": "/path",
      "dimension": "D2",
      "score": 3,
      "why": "Continue lands on the Deal page in a hard cut; nothing animates what changed.",
      "benchmark": "Duolingo path: the node you finished fills, then the next one opens"
    },
    {
      "surface": "/path",
      "dimension": "D3",
      "score": 2.5,
      "why": "The pulse row and goal read, but the 'Last meeting:' line repeats the debrief's subtitle in 14px.",
      "benchmark": "Stripe dashboard: what changed since you were last here"
    },
    {
      "surface": "/path",
      "dimension": "D6",
      "score": 3,
      "why": "Prep meeting 2 is the one action, above the fold at 1440 and at 489px on a 390 phone.",
      "benchmark": "Superhuman: the next thing to do is always the top thing"
    },
    {
      "surface": "/path",
      "dimension": "D9",
      "score": 3,
      "why": "Composed at 1440, but Stage still reads Pipeline after two perfect meetings and after a walkout.",
      "benchmark": "Linear: status always true"
    },
    {
      "surface": "/path",
      "dimension": "D10",
      "score": 1.5,
      "why": "Return trip scored 1/3 at 1440 and 390: no who moved, who joins, or what you won in their words.",
      "benchmark": "F1 pit wall: the lap you just ran, then the next one"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D2",
      "score": 3,
      "why": "Huddle choice answers in under 100ms with Meera's reply; Walk in hands to a 1.28s title card.",
      "benchmark": "Pentiment: scene opens on who is in it"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D3",
      "score": 3.5,
      "why": "One goal line, one question, two options; 8 text looks above the fold.",
      "benchmark": "Linear: one focal point"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D6",
      "score": 3,
      "why": "Clear Walk in, but meeting 3 says metrics and economic buyer are still open after a 100% meeting 1.",
      "benchmark": "Duolingo: progress shown is always true"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D9",
      "score": 3.5,
      "why": "Calm and finished; cast strip shows four people while the debrief promised a CISO.",
      "benchmark": "Apple: cast list matches the scene"
    },
    {
      "surface": "/room/[tier]/[mode]#brief",
      "dimension": "D10",
      "score": 2.5,
      "why": "Marcus quotes last time's buyer line, which carries memory; the same two prep items repeat in meetings 2 and 3.",
      "benchmark": "Mass Effect: the squad briefs on what you just did"
    }
  ],
  "findings": [
    {
      "id": "R11-A-001",
      "surface": "/room/1/drill-1",
      "state": "after every move, from reply to next question",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "bet",
      "title": "No Continue: the next speaker answers when the reply is read",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-T1-verdict.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A5-M2-CTL-02.png"
        },
        {
          "type": "metric",
          "name": "Continue shown after buyer reply lands, turn 1",
          "value": 1098,
          "unit": "ms",
          "tool": "Chrome DevTools"
        }
      ],
      "current": "Every move ends on a verdict word and a Continue button; Catch the line already skips it and flows straight into the next move.",
      "proposed": "Remove Continue after every move. The next speaker enters when the reply's reading time is up (250 wpm plus a 600ms beat); any tap skips ahead. Removes one button and one tap per move.",
      "benchmark": "Oxenfree: conversation never stops for a confirm button",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "People in a meeting don't wait for you to press next. Removing the per-move confirm turns seven graded exchanges into one conversation you are inside.",
        "synergy": "Catch the line already flows without Continue; the reveal beats and keys 1 to 3 stay. Skip already exists as the escape.",
        "trial": "Meeting 1 on every path with Continue removed after strong moves only; compare meeting-2 starts and replays.",
        "kill_metric": "Meeting 1 completion or same-day meeting 2 starts fall."
      },
      "confidence": "Medium"
    },
    {
      "id": "R11-A-002",
      "surface": "/room/1/drill-1",
      "state": "between your tap and the buyer's reply",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "bet",
      "title": "Your line stays on the table above the buyer's answer",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-T1-02.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-T1-05.png"
        },
        {
          "type": "metric",
          "name": "Your line visible before erasure, turn 1 at 1440",
          "value": 398,
          "unit": "ms",
          "tool": "Chrome DevTools"
        }
      ],
      "current": "Your chosen line shows for 362 to 544ms, then is replaced by the reply; only one line is ever on the table.",
      "proposed": "Keep your line and the reply together as one two-line exchange until the next move; remove the one-line-at-a-time swap that erases your words.",
      "benchmark": "Disco Elysium: your words stay in the log the speaker answers",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "A reply only means something next to what provoked it. Two lines on the table make cause and effect visible without a verdict.",
        "synergy": "Uses the existing stage line and bubble; no new panel, just stop erasing.",
        "trial": "Every path, meeting 1, two-line exchange vs today; ask players to recall what they said.",
        "kill_metric": "Time per move rises over 20% with no gain in strong-move rate."
      },
      "confidence": "High"
    },
    {
      "id": "R11-A-003",
      "surface": "/room/1/drill-1",
      "state": "debrief after a strong meeting",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "bet",
      "title": "Debrief leads with the one buyer line you won",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A4-01.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A4-02.png"
        },
        {
          "type": "metric",
          "name": "Right-column words, strong debrief",
          "value": 88,
          "unit": "words",
          "tool": "Chrome DevTools"
        }
      ],
      "current": "Debrief opens on 'Next meeting earned.' and 100%, a three-cell stats row, seven move dots and an 88-word right column at 14px.",
      "proposed": "Lead with one sentence: the buyer quote that won it, with who said it. Remove the stats row, move dots and skills panel from first view; they open on tap.",
      "benchmark": "Apple Fitness+: summary leads with your one best moment",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "The so what of a meeting is what the buyer said, not a percentage. Leading with it teaches the line to use on Monday.",
        "synergy": "The quote already exists in the follow-up email and Buyer proof; this promotes it and folds the rest.",
        "trial": "Meeting 1 debrief on every path; five-second test: can players say what they won?",
        "kill_metric": "Under 60% of testers name the won fact after five seconds."
      },
      "confidence": "Medium"
    },
    {
      "id": "R11-A-004",
      "surface": "/path",
      "state": "debrief to Deal page, after meeting 1",
      "viewport": "both",
      "persona": "P9",
      "dimension": "D6",
      "kind": "bet",
      "title": "Deal page says what just happened, then the next meeting",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-03.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A6-04.png"
        },
        {
          "type": "quote",
          "text": "Last meeting: You left with a number they will be measured on and the name of who signs."
        },
        {
          "type": "screenshot",
          "ref": "A-X-05.png"
        }
      ],
      "current": "Return trip scores 1/3: one 'Last meeting:' line repeats the debrief subtitle; the stake card and rival tile are unchanged from before the meeting.",
      "proposed": "Replace the 'Last meeting:' line and static stake card with one since-last-meeting row: who moved, the buyer line you won, who joins next, what meeting 2 must leave with.",
      "benchmark": "F1 pit wall: last lap, then next stint",
      "impact": 3,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "bet": {
        "thesis": "The Deal page is the seam players cross most. If it remembers the meeting, the next one feels like a continuation, not a new level.",
        "synergy": "Debrief already holds who moved, quotes and the next-step line; the Deal page just reads them.",
        "trial": "Every path's Deal page after meeting 1 and 2; score return trip 0 to 3 in a hallway test.",
        "kill_metric": "Meeting 2 start rate within one minute of the debrief does not rise."
      },
      "confidence": "Medium"
    },
    {
      "id": "R11-A-005",
      "surface": "/room/1/drill-1",
      "state": "after every move, verdict chip",
      "viewport": "both",
      "persona": "P8",
      "dimension": "D10",
      "kind": "upgrade",
      "title": "Kill a darling: retire the one-word verdict chip",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A1-T1-verdict.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A5-M2-T3-verdict.png"
        },
        {
          "type": "quote",
          "text": "Strong."
        }
      ],
      "current": "Every move ends with 'Strong.', 'Held.', 'Opened.' or 'Flagged. −10% floor' at 1.6 to 2.4s, after the posture word already said it.",
      "proposed": "Remove the verdict chip from the room. The posture word and the buyer's next line carry the result; the grade waits for the debrief's move-by-move row.",
      "benchmark": "Pentiment: no grade appears mid-conversation",
      "impact": 3,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "Medium"
    },
    {
      "id": "R11-A-006",
      "surface": "/room/1/drill-1",
      "state": "buyer reply to Continue, turns 1 to 4",
      "viewport": "1440",
      "persona": "P2",
      "dimension": "D2",
      "kind": "fix",
      "title": "Reply dwell ignores length: 1.0 to 1.7s for 15–18 words",
      "evidence": [
        {
          "type": "metric",
          "name": "Turn 1 reply 17 words, dwell before Continue",
          "value": 1098,
          "unit": "ms",
          "tool": "Chrome DevTools"
        },
        {
          "type": "metric",
          "name": "Turn 3 reply 18 words, dwell",
          "value": 1630,
          "unit": "ms",
          "tool": "Chrome DevTools"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-T3-04.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A6-T1-verdict.png"
        }
      ],
      "current": "Replies of 17, 15, 18 and 18 words need 4.1, 3.6, 4.3 and 4.3s at 250 wpm; Continue appears after 1.10, 1.05, 1.63 and 1.66s.",
      "proposed": "Remove the flat reveal cap; hold each reply for its reading time at 250 wpm plus one beat, so dwell is earned by length, not by a fixed timer.",
      "benchmark": "Real discovery call: the buyer finishes the sentence",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-007",
      "surface": "/room/1/drill-1",
      "state": "your tap to buyer reply, turns 1 to 4",
      "viewport": "both",
      "persona": "P2",
      "dimension": "D2",
      "kind": "fix",
      "title": "Your words vanish in under 0.6 seconds",
      "evidence": [
        {
          "type": "metric",
          "name": "Your line visible, turns 1–4 at 1440",
          "value": 362,
          "unit": "ms min",
          "tool": "Chrome DevTools"
        },
        {
          "type": "metric",
          "name": "Your line visible, turn 3 at 390",
          "value": 544,
          "unit": "ms",
          "tool": "Chrome DevTools"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-T2-02.png"
        }
      ],
      "current": "Your line is visible 398, 362, 540 and 512ms (390: 380, 396, 544, 527ms), shorter than its own reading time.",
      "proposed": "Remove the erase step: your line fades to secondary when the reply lands instead of being replaced.",
      "benchmark": "iMessage: your bubble stays when they reply",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-008",
      "surface": "/room/1/drill-1",
      "state": "pressing Continue to next question",
      "viewport": "both",
      "persona": "P2",
      "dimension": "D2",
      "kind": "upgrade",
      "title": "Next speaker snaps in 51ms with no entrance beat",
      "evidence": [
        {
          "type": "metric",
          "name": "Continue tap to next options, turns 1–4",
          "value": 51,
          "unit": "ms min",
          "tool": "Chrome DevTools"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-T1c-10.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A1-T2-q.png"
        }
      ],
      "current": "After Continue the next speaker, question and three options all appear within 51 to 85ms, in one cut.",
      "proposed": "Remove the simultaneous reveal: the speaker's line lands first, the options follow on the existing stagger beat, no new motion.",
      "benchmark": "Hades: portrait turns before the line arrives",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-009",
      "surface": "/room/1/drill-2",
      "state": "CISO enters mid-meeting, after move 3",
      "viewport": "1440",
      "persona": "P8",
      "dimension": "D10",
      "kind": "upgrade",
      "title": "The CISO appears mid-meeting with no entrance",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-M2-CTL-01.png"
        },
        {
          "type": "quote",
          "text": "Staff already use a free chatbot for credit memo drafting for commercial lending."
        }
      ],
      "current": "Linh, CISO, is added to the cast strip 9ms after Continue, already speaking; she was never in the huddle cast.",
      "proposed": "Remove the silent cast insert; let one existing seat hand over ('Linh from security has a question') as the stage line before hers.",
      "benchmark": "A real committee call: someone joins and is introduced",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-010",
      "surface": "/room/1/drill-1",
      "state": "after a weak move, fresh context",
      "viewport": "1440",
      "persona": "P8",
      "dimension": "D10",
      "kind": "upgrade",
      "title": "The grade lands in the same frame as the room's reaction",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A3-T1-verdict.png"
        },
        {
          "type": "metric",
          "name": "Posture 'guarded' to 'Flagged. −10% floor'",
          "value": 54,
          "unit": "ms",
          "tool": "Chrome DevTools"
        },
        {
          "type": "quote",
          "text": "A demo tailored to what? We have not told you our situation yet."
        }
      ],
      "current": "After the trap, 'guarded' and Continue appear at 1128ms and 'Flagged. −10% floor' at 1184ms; the room has 544ms of reply before the grade.",
      "proposed": "Remove the in-room grade and floor chip; the buyer's face and next line show the miss, the lesson waits for the debrief.",
      "benchmark": "Disco Elysium: the character reacts, the skill check result is quiet",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-011",
      "surface": "/room/1/drill-1",
      "state": "after four weak moves, walkout",
      "viewport": "1440",
      "persona": "P8",
      "dimension": "D10",
      "kind": "upgrade",
      "title": "No recovery within the exchange before the walkout",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A3-close.png"
        },
        {
          "type": "quote",
          "text": "I think we will leave it there for today. Send me something in writing."
        }
      ],
      "current": "Four misses end the meeting at move 4 with all seats 'Gone'; no move lets you repair a miss inside the same exchange.",
      "proposed": "Replace the coach lesson chip after a miss with one repair move in the same exchange (acknowledge and re-ask), scored lower than a clean move.",
      "benchmark": "Real discovery call: 'Let me back up, what I should have asked…'",
      "impact": 2,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "Medium"
    },
    {
      "id": "R11-A-012",
      "surface": "/room/[tier]/[mode]#brief",
      "state": "huddle to title card to room, Walk in",
      "viewport": "both",
      "persona": "P2",
      "dimension": "D2",
      "kind": "fix",
      "title": "Title card double-exposes over the room's opening line",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-05-01.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A5-05-03.png"
        },
        {
          "type": "metric",
          "name": "Title card visible",
          "value": 1287,
          "unit": "ms",
          "tool": "Chrome DevTools"
        }
      ],
      "current": "The serif title card sits for 1.28s over a room that is already painted; the goal line overlaps the buyer's quote and options are readable underneath.",
      "proposed": "Remove the room from behind the card: paint the cast first, then the opening line after the card fades.",
      "benchmark": "Apple Fitness+: title, then the room",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-013",
      "surface": "/room/[tier]/[mode]#brief",
      "state": "debrief to Deal page to huddle, meeting 2",
      "viewport": "both",
      "persona": "P6",
      "dimension": "D6",
      "kind": "fix",
      "title": "Debrief promises a CISO the next huddle never names",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A4-01.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A5-04.png"
        },
        {
          "type": "quote",
          "text": "CISO joins the next meeting · Criteria, Process"
        }
      ],
      "current": "Meeting 1 debrief says 'CISO joins the next meeting'; the Deal page and meeting 2 huddle list only Gemma, Jisoo, Farah and Malcolm.",
      "proposed": "Remove the four-name cast strip in the huddle and show the next meeting's actual cast, with the joiner marked 'joins'.",
      "benchmark": "Pentiment: who is in the scene is who you meet",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-014",
      "surface": "/room/[tier]/[mode]#brief",
      "state": "debrief to huddle, meeting 3 after 100% meetings",
      "viewport": "1440",
      "persona": "P6",
      "dimension": "D6",
      "kind": "fix",
      "title": "Huddle says verified signals are still open",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-07.png"
        },
        {
          "type": "quote",
          "text": "Still open from last time: metrics and economic buyer."
        }
      ],
      "current": "After meeting 1 at 100% (both verified), meeting 3's huddle says metrics and economic buyer are still open.",
      "proposed": "Remove the 'Still open' line when nothing is open; when something is, name it from the last debrief's Buyer proof.",
      "benchmark": "Duolingo: progress shown is always true",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-015",
      "surface": "/room/1/drill-2",
      "state": "room to debrief, meeting 2",
      "viewport": "1440",
      "persona": "P6",
      "dimension": "D6",
      "kind": "fix",
      "title": "Next step names a joiner who has sat in every meeting",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A4-02.png"
        },
        {
          "type": "quote",
          "text": "Gemma joins the next meeting · Champion, Paper"
        }
      ],
      "current": "Meeting 2 debrief says 'Gemma joins the next meeting', but Gemma was in meetings 1 and 2.",
      "proposed": "Replace 'joins' with what the next meeting needs from that seat ('Gemma: champion test'); remove the joiner claim unless the cast changes.",
      "benchmark": "Linear: next action names the real next thing",
      "impact": 1,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-016",
      "surface": "/path",
      "state": "debrief to Deal page, after two passes and after a walkout",
      "viewport": "both",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Deal stage reads Pipeline whether you win or walk out",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-06.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A3-04.png"
        },
        {
          "type": "quote",
          "text": "Stage\nPipeline"
        }
      ],
      "current": "Stage reads 'Pipeline' after two 100% meetings and after a walkout; the debrief's 'Trust Lost' never reaches the Deal page.",
      "proposed": "Remove the static Stage cell; replace with the one field that moved since last meeting (signals 2/22 to 4/22, or trust lost).",
      "benchmark": "Stripe dashboard: what changed since last visit",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-017",
      "surface": "/room/1/drill-1",
      "state": "debrief, stats row and headline",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "upgrade",
      "title": "Debrief stacks small label, big value, small caption",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A4-01.png"
        },
        {
          "type": "metric",
          "name": "Headline 44px vs stat 64px, both weight 500",
          "value": 64,
          "unit": "px",
          "tool": "Chrome DevTools"
        }
      ],
      "current": "44px 'Next meeting earned.' beside a 64px '100%'; then 14px 'Deal stage' over 16px 'Pipeline' over 14px 'Current stage', three times.",
      "proposed": "One focal point: the sentence at title size; remove the 64px stat and the caption line under each value ('Current stage', 'No one guarded').",
      "benchmark": "Stripe receipt: one total, one line",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-018",
      "surface": "/room/1/drill-1",
      "state": "debrief, right-hand column",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "upgrade",
      "title": "Right column is 88 words of 14px email and lists",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A4-01.png"
        },
        {
          "type": "metric",
          "name": "Right-column words, strong / weak debrief",
          "value": 88,
          "unit": "words vs 69",
          "tool": "Chrome DevTools"
        }
      ],
      "current": "Right column holds the follow-up email, Buyer proof and Skills you built: 88 words strong, 69 weak, all at 14px.",
      "proposed": "Collapse the right column into one 'Copy for Monday' row that opens the email; remove Buyer proof (repeats the email) and Skills you built from first view.",
      "benchmark": "Superhuman: one action per pane",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-019",
      "surface": "/room/1/drill-1",
      "state": "debrief after a failed meeting",
      "viewport": "1440",
      "persona": "P4",
      "dimension": "D3",
      "kind": "fix",
      "title": "Weak debrief contradicts itself: 7 of 7, 0 of 4",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A3-03.png"
        },
        {
          "type": "quote",
          "text": "Move by move · 0 of 4 strong"
        },
        {
          "type": "quote",
          "text": "Account research\nPracticed"
        }
      ],
      "current": "Header reads '7 of 7' while the row says '0 of 4 strong'; 'Account research' shows 'Practiced' after a flagged research move.",
      "proposed": "Remove the progress header on a walkout and show 'Walked out at move 4'; remove skill chips the meeting did not earn.",
      "benchmark": "Things 3: every count agrees",
      "impact": 1,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-020",
      "surface": "/room/1/drill-2",
      "state": "Catch the line, then next move",
      "viewport": "1440",
      "persona": "P2",
      "dimension": "D2",
      "kind": "upgrade",
      "title": "Catch the line already flows; every move should",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-M2-CTL-02.png"
        },
        {
          "type": "quote",
          "text": "Caught it. Size the shadow use first. It is the real case for control."
        }
      ],
      "current": "After Catch the line the coach line and the next three moves appear with no Continue; every other move stops on one.",
      "proposed": "Use the Catch the line flow as the room's default and remove the Continue step from ordinary moves.",
      "benchmark": "Oxenfree: choice, reply, next choice, no confirm",
      "impact": 2,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-021",
      "surface": "/room/[tier]/[mode]#brief",
      "state": "Deal page to huddle, meetings 2 and 3",
      "viewport": "1440",
      "persona": "P6",
      "dimension": "D6",
      "kind": "upgrade",
      "title": "Same two prep items offered in meetings 2 and 3",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-A5-04.png"
        },
        {
          "type": "screenshot",
          "ref": "A-A5-07.png"
        },
        {
          "type": "quote",
          "text": "Security and deployment brief"
        }
      ],
      "current": "Meera offers 'Security and deployment brief' and '$840k ACV payback and cap model' before meetings 2 and 3, regardless of what you brought last time.",
      "proposed": "Remove the item already brought last meeting; offer the one the debrief says is now missing.",
      "benchmark": "Mass Effect: the briefing changes with what you did",
      "impact": 1,
      "effort": "S",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "High"
    },
    {
      "id": "R11-A-022",
      "surface": "/room/1/drill-1",
      "state": "cross-path, OpenAI × Banking & FSI meeting 1",
      "viewport": "1440",
      "persona": "P8",
      "dimension": "D10",
      "kind": "upgrade",
      "title": "Changing your company changes nothing the buyer says",
      "evidence": [
        {
          "type": "screenshot",
          "ref": "A-X-T1-verdict.png"
        },
        {
          "type": "metric",
          "name": "Continue after reply, turn 1, OpenAI path",
          "value": 1608,
          "unit": "ms",
          "tool": "Chrome DevTools"
        },
        {
          "type": "screenshot",
          "ref": "A-X-05.png"
        }
      ],
      "current": "OpenAI × Banking meeting 1 plays the same buyer lines and timings as Anthropic × Banking (Continue at 1608 vs 1616ms).",
      "proposed": "Replace one opening buyer line per company path with the rival's cited posture ('We already pay for ChatGPT seats'), removing a generic line.",
      "benchmark": "Real call: the buyer names the incumbent",
      "impact": 1,
      "effort": "M",
      "scope": "every path",
      "guardrail": "clear",
      "confidence": "Medium"
    }
  ],
  "not_tested": [
    {
      "item": "Sierra × Healthcare path",
      "reason": "Cross-path check used OpenAI × Banking & FSI (huddle, meeting 1, debrief, Deal page, meeting 2 huddle)"
    },
    {
      "item": "Meeting 3 played in full",
      "reason": "Walked to the meeting 3 huddle only; brief asked for two full meetings"
    },
    {
      "item": "Meeting 2 on a 390 phone",
      "reason": "Phone run covered meeting 1 and the seam to the meeting 2 huddle"
    },
    {
      "item": "Real touch latency on a device",
      "reason": "Headless Chromium with touch emulation; taps were key presses for millisecond timing"
    },
    {
      "item": "Sound effects",
      "reason": "Headless run, no audio output"
    }
  ]
}
```
