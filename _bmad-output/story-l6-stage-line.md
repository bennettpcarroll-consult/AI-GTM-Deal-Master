---
title: Journalistic stage line
type: story
id: L6
status: built
baseline: cursor/room-presences-l5-55cf
---

# L6: Journalistic stage line

**As** a learner reading the room **I want** the buyer's words first **so that** the screen is a meeting, not a script.

## Acceptance

- Given a line on stage, then the quote is first at `t-stage` and the byline (avatar, name, title, sentence case) follows it. Nothing above the quote names the speaker, and the byline is not small caps.
- Given an earlier turn, then the depth whisper is that turn's content, verbatim. It is not a summary.
- Given the read, then it sits within 8px of the line, with a profit or leak rule.
- Given the options, then they stack inside `max-w-options`. Keys 1, 2, 3 and Enter still work.
- Given a miss sheet or the leave dialog, then it docks to the stage column.

## Out of scope

Interrupt visuals, choosing who speaks, and the bot gate.
