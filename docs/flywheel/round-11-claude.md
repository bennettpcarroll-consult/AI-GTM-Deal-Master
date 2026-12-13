# Round 11, Reviewer C: Claude's sealed read

Intake copy: R11-C-005's proposal was over the 45-word limit and voided on first intake; it is shortened here with the same meaning. The sealed original is in project files `flywheel-r11-claude-sealed/`.

Written on 2026-12-13 before either model's return. Built from `main` at c296cb1 (after Round 10 W3), using the film in `flywheel-r11/screen-pack/film/` (Anthropic × Banking & FSI, 1440 and 390) and Benney's five screenshots. Timings come from the frames and the reveal plan.

## Verdict

The people are good; the exchange between them and you is a quiz. Five things make it one:

1. **Your words don't exist.** Your line shows in small sans under a "You" label for about half a second, then the reply replaces it. A 15-word line needs about 3.5s to read at a normal pace. The table never shows what you said and what they said together, so there is no exchange to feel.
2. **Reading time is a fixed budget.** A reply gets 0.4s plus 30ms a word, capped at 1.2s (about 2,000 words a minute), inside a 3.5s cap on the whole turn. People read about 250 words a minute. The cap, not the words, sets the pace.
3. **Every move ends in a grade and a button.** "Strong." and Continue after every move is the exact shape of a quiz: answer, mark, next question.
4. **Continue is a hard cut.** Under 0.2s after Continue a different seat is asking a new question, the options are live, the phase counter ticks, and the reply you earned is gone. Nobody hands the topic over.
5. **The thread breaks after the room.** The debrief knows who moved, the best buyer line and who joins next. The Deal page shows none of it: "Last meeting:" repeats the anchor sentence in small type under a title-size anchor for the next meeting.

## One exchange

Five beats, paced by words, and the room moves on by itself unless you missed:

1. **You say it** (0 to your line's reading time, at 230ms a word, from 1.2s to 4s). Your line rises onto the table from your seat in the stage size, in sans (the serif stays the buyer's), with no "You" label. Your seat marker lights.
2. **The room hears it** (600 to 900ms). The answered seat's posture shifts, and up to two listener cues show. This is the grade on a strong move: no verdict word.
3. **They answer** (the reply's reading time at 230ms a word, from 1.5s to 6s a line). The reply lands under your line; both stay. A two-speaker reply plays line by line.
4. **The handoff** (1s to 2s). The next speaker's seat lights and their setup line, or a one-line bridge from the chair at a phase change, takes the table. Your exchange recedes to one dim line above.
5. **Your move.** The options rise. Enter or a tap anywhere hurries any beat; nothing waits on a button.

The 3.5s turn cap retires; each line has its own cap. A whole strong turn lands at about 8 to 14s, the pace of a real meeting.

## Where the quiz comes from

The 0.5s flash of your line, the one-word verdict, Continue after every move, the counter ticking at the cut, and a reply that vanishes.

## The handoff

The data already has setup lines for some beats and the agenda phase for all of them. A phase change becomes a spoken bridge from the chair. The authored copy is the gap: not every speaker change has a bridge line.

## The miss

The buyer shows it first: a cool reply, the seat cools, and a silent listener reacts. Then the lesson rises in the dock, and Continue stays for a miss only. The floor delta chip leaves the dock for the Deal drawer, where the floor already lives.

## The so what

The debrief leads with one line in the buyer's words: the best line you earned and who said it ("Hundreds of drafts a week. I need logging and retention I control." Linh, CISO). Then the anchor answer and the one seat that moved. The right column folds: the follow-up sits behind Copy for Monday, and skills become one line. The five equal plates become one row of faces, with only the seat that moved enlarged.

## The return trip

One record, "Just now", carries the win line, who said it, what is still open and who joins next. The debrief writes it, the Deal card opens with it above the next anchor, and the huddle's RVP opens with it. "Last meeting:" and the generic position line leave the card's top. The position moves into Market intel, which already holds it.

## Bets ranked

1. The room carries on: no verdict and no Continue on a strong move (C-003).
2. The table keeps the exchange (C-001).
3. Reading pace, not a cap (C-002).
4. Just now: one record from the debrief to the Deal page to the huddle (C-005).

## Kill a darling

The one-word verdict after a strong move. The posture shift and the signal tick already say it. Removing it frees the dock and ends the quiz rhythm.

## Steelman against my top bet

A player who wants to think after a strong move loses the pause. Without a word, the grade feels vaguer, and an auto-flowing room can read as a cutscene. Mitigation: the options never arrive before the reply is readable, the signal chip ticks visibly, and any tap hurries.

## What the other two will miss

- **Grok** will reach for voice, free text or a clock, which are all closed. It may also add a reactions bar instead of removing the grade.
- **Antigravity** will spec an exact beat machine but miss the copy gap: bridges need words someone writes for every path.

```json
{
  "reviewer": "C",
  "round": 11,
  "site": "https://dealmaster.tech",
  "date": "2026-12-13",
  "scorecard": [
    { "surface": "/room/[tier]/[mode]", "dimension": "D10", "score": 2.5, "why": "The seats react, but every move ends in a grade and a button; your line is gone in half a second.", "benchmark": "Disco Elysium: your line and theirs stay together in the column" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D2", "score": 2.5, "why": "Continue hard-cuts to a new seat, a new question and live options under 0.2s.", "benchmark": "Oxenfree: the next speaker comes in over the end of the last line" },
    { "surface": "/room/[tier]/[mode]", "dimension": "D3", "score": 2.5, "why": "Debrief right column is three stacked panels of full quotes; five equal plates say one thing.", "benchmark": "Apple Fitness: one ring summary, then detail on tap" },
    { "surface": "/path", "dimension": "D6", "score": 2.5, "why": "After a meeting the card does not say what just happened or who joins next.", "benchmark": "Duolingo: the path animates the node you just finished, then the next one" },
    { "surface": "/path", "dimension": "D9", "score": 3, "why": "Six type steps on the deal card; the eye lands mid-card on the anchor after a small kicker and body text.", "benchmark": "Linear: one title, one meta line" }
  ],
  "findings": [
    { "id": "R11-C-001", "surface": "/room/[tier]/[mode]", "state": "the first second after any move", "viewport": "both", "persona": "P8", "dimension": "D10", "kind": "bet", "title": "The table keeps the exchange: your line, then theirs", "evidence": [{ "type": "screenshot", "ref": "film/sheet-1440-strong-turn.png" }], "current": "Your line shows in small sans under a You label for about half a second, then the reply replaces it.", "proposed": "Your line rises onto the table at the stage size in sans and stays while the reply lands beneath it; the pair recedes at the handoff. Retires the You label and the half-second flash.", "benchmark": "Disco Elysium: the dialogue column keeps your line above the answer", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": { "thesis": "A conversation is two lines seen together. Seeing what you said next to what it caused is the feeling of being in the room.", "synergy": "Uses the stage, the seat light and the receded line that already exist; no new panel.", "trial": "Every path in one PR; the film before and after at the same frame times.", "kill_metric": "Players skip more turns (three-skip brisk latch fires more often) than before." }, "code_ref": "planReveal spots put the learner line at commit and the reply at reply; lineOnStage shows only the latest", "confidence": "High" },
    { "id": "R11-C-002", "surface": "/room/[tier]/[mode]", "state": "a reply of more than 12 words", "viewport": "both", "persona": "P2", "dimension": "D2", "kind": "bet", "title": "Reading pace sets each line, not a 3.5s turn cap", "evidence": [{ "type": "screenshot", "ref": "film/1440-11-turn01-0500ms.png" }], "current": "A reply gets 0.4s plus 30ms a word, capped at 1.2s, inside a 3.5s cap on the whole turn.", "proposed": "Each line holds for 230ms a word with a floor and a per-line cap, and the person's pause before the reply is 600 to 900ms. Retire the turn cap; a tap or Enter hurries any beat.", "benchmark": "Netflix subtitle timing: duration follows reading speed, not a fixed slot", "impact": 3, "effort": "S", "scope": "every path", "guardrail": "clear", "bet": { "thesis": "Pace is the difference between a quiz and a talk. Lines that hold long enough to be read feel spoken.", "synergy": "Only changes the reveal numbers; the beat machine, skip and brisk latch stay.", "trial": "Change the tokens, film one meeting, compare tap-to-options per turn.", "kill_metric": "Meeting completion rate falls, or skips per turn double." }, "code_ref": "MOTION.beat readPerWord, readCap, cap", "confidence": "High" },
    { "id": "R11-C-003", "surface": "/room/[tier]/[mode]", "state": "after a strong move, before the next question", "viewport": "both", "persona": "P8", "dimension": "D10", "kind": "bet", "title": "No verdict and no Continue after a strong move", "evidence": [{ "type": "screenshot", "ref": "benney/b3_reply_held_continue.png" }], "current": "Every move ends with a one-word verdict and Continue, then a hard cut to the next seat's question.", "proposed": "On a strong move the posture shift and the signal tick are the grade; the next speaker's line or a chair bridge takes the table and the options rise. Continue stays for a miss only. Removes the verdict word and a button per turn.", "benchmark": "Mass Effect: the scene carries on after your pick; the result shows in faces", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": { "thesis": "Answer, mark, next is the shape of a quiz. Take the mark and the button away and what remains is a meeting.", "synergy": "Setup lines, posture, listener cues and the agenda phase already exist; this only stops interrupting them.", "trial": "Strong moves on every path in one PR; Continue on misses unchanged.", "kill_metric": "Debrief recall: players can no longer say which moves were strong (move strip taps fall)." }, "code_ref": "planReveal order and the reaction dock's continueReaction", "confidence": "Medium" },
    { "id": "R11-C-004", "surface": "/room/[tier]/[mode]", "state": "after a trap or weak move", "viewport": "both", "persona": "P3", "dimension": "D4", "kind": "upgrade", "title": "A miss is answered first, taught second", "evidence": [{ "type": "screenshot", "ref": "film/1440-12-turn02-1300ms.png" }], "current": "Within 1.3s the dock shows Flagged, the floor delta, an Elite move chip and the lesson beside the cool reply.", "proposed": "The cool reply and the seat cooling land and hold for their reading time, then the lesson rises with Continue. The floor delta leaves the dock for the Deal drawer.", "benchmark": "Duolingo: the correction never covers the sentence being corrected", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R11-C-005", "surface": "/path", "state": "debrief to Deal page to the next huddle", "viewport": "both", "persona": "P5", "dimension": "D6", "kind": "bet", "title": "Just now: one record from the debrief to the next meeting", "evidence": [{ "type": "screenshot", "ref": "benney/b5_deal_page_after.png" }, { "type": "screenshot", "ref": "benney/b4_debrief_clean_run.png" }], "current": "The debrief names who joins next and holds the buyer lines; the Deal page shows only a generic Last meeting sentence.", "proposed": "One record carries the best buyer line won, who said it, what is still open and who joins next. The debrief, the deal card and the huddle all open on it. Replaces Last meeting and the position line on the card.", "benchmark": "Duolingo: the path picks up at the node you just finished", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "bet": { "thesis": "Continuity is the product: a deal is a run of meetings, and the hub should feel like the corridor after one.", "synergy": "Uses the anchor answer, the follow-up's quotes, the seat plates and the joiner line that already exist.", "trial": "Every path; screen the card after a pass and after a miss.", "kill_metric": "Share of players who start the next meeting the same session does not rise." }, "code_ref": "deal-card last memory line; debrief joiner and follow-up dealBook quotes", "confidence": "High" },
    { "id": "R11-C-006", "surface": "/room/[tier]/[mode]", "state": "waiting for a move with the pointer resting on an option", "viewport": "1440", "persona": "P7", "dimension": "D9", "kind": "fix", "title": "Two options look selected at once", "evidence": [{ "type": "screenshot", "ref": "benney/b1_catch_the_line.png" }], "current": "The first option carries the ink focus ring while the hovered third option glows gold, so two moves look chosen.", "proposed": "One selected look: the hovered option takes the ring and the focus ring leaves the first option until the keyboard is used.", "benchmark": "Linear: hover and focus are one state", "impact": 1, "effort": "S", "scope": "every surface of this kind", "guardrail": "clear", "confidence": "High" },
    { "id": "R11-C-007", "surface": "/room/[tier]/[mode]", "state": "debrief after a clean run", "viewport": "1440", "persona": "P4", "dimension": "D3", "kind": "upgrade", "title": "The debrief leads with the line you won", "evidence": [{ "type": "screenshot", "ref": "benney/b4_debrief_clean_run.png" }], "current": "Headline and percentage, then a pulse box, a move strip, five plates and three right-hand panels of quotes and skills.", "proposed": "Lead with the best buyer line earned and who said it, then the anchor answer. Fold the follow-up behind Copy for Monday and skills to one line. Removes two panels from first view.", "benchmark": "Strava: one headline effort, then splits on tap", "impact": 3, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" },
    { "id": "R11-C-008", "surface": "/room/[tier]/[mode]", "state": "debrief, How you left the room", "viewport": "both", "persona": "P4", "dimension": "D3", "kind": "upgrade", "title": "Five equal plates say one thing", "evidence": [{ "type": "screenshot", "ref": "benney/b4_debrief_clean_run.png" }], "current": "Five large plates, each with a portrait and the same Leaning in, take half the debrief.", "proposed": "One row of faces with their posture dot; only the seat that moved most is drawn large with its line. Replaces four plates.", "benchmark": "Apple Fitness: one ring row, the closed ring highlighted", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R11-C-009", "surface": "/path", "state": "deal card at 1440 after a meeting", "viewport": "both", "persona": "P7", "dimension": "D9", "kind": "upgrade", "title": "Six type steps put the focal point mid-card", "evidence": [{ "type": "screenshot", "ref": "benney/b5_deal_page_after.png" }], "current": "Small industry, body position line, heading-size pulse, small meeting label, title anchor, small last meeting.", "proposed": "Three steps: a small meta line (meeting N and who joins), the anchor as the one title, a body line of Just now. Pulse values drop to body weight; the position line moves to Market intel.", "benchmark": "Linear issue header: one title, one meta line", "impact": 2, "effort": "S", "scope": "every path", "guardrail": "clear", "confidence": "High" },
    { "id": "R11-C-010", "surface": "/room/[tier]/[mode]", "state": "a phase change after Continue (Opening to Value)", "viewport": "both", "persona": "P8", "dimension": "D10", "kind": "upgrade", "title": "The phase change is said, not ticked", "evidence": [{ "type": "screenshot", "ref": "film/1440-11-turn01-continue-0200ms.png" }], "current": "The counter in the top bar ticks while a new seat asks a new question in the same frame.", "proposed": "The chair says one bridge line at each of the meeting's two phase changes, then the next speaker takes it. The counter keeps its place but stops being the only signal.", "benchmark": "A real discovery call: the chair moves the agenda out loud", "impact": 2, "effort": "M", "scope": "every path", "guardrail": "clear", "confidence": "Medium" }
  ],
  "not_tested": [
    { "item": "Pillar 2 price pushback and the walkout", "reason": "Film covers pillar 1 meeting 1 only" }
  ]
}
```
