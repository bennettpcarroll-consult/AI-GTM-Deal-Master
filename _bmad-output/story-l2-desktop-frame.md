---
title: Desktop frame, tokens and the viewport gate
type: story
id: L2
status: in-progress
baseline: cursor/progressive-reveal-a5f9
---

# L2: Desktop frame, tokens and the viewport gate

**As** a learner on a laptop **I want** the app to sit in the 1440 frame **so that** a screen can be composed in columns instead of a 560 column floating in empty space.

## Acceptance

- Given a phone or tablet under 1024, when an unadopted screen renders, then it is still the 560 column with a 20px gutter.
- Given a screen that has not adopted a layout, when the window is 1024 or wider, then the composition stays a centred 560 (`data-layout="column"`, `data-measure`) inside the page frame.
- Given `WIDTH`, then `stage` is 46rem, `options` is 56rem, `rail` is 18rem and `nav` is 15rem, and `column` remains 560px as the reading measure.
- Given type, then `t-stage` is 19px at 375 and 26px at 1440, grows by less than 40%, and is not part of the descending ramp.
- Given the page, then it uses `min-h-dvh` and never `h-dvh`, so 200% zoom and long lines reflow.
- Given `scripts/viewport-check.cjs`, then it visits 373, 390, 768, 1024, 1280, 1440 and 1920, and T23 fails an adopted layout (`board`, `stage`, `split`) that letterboxes. A `column` layout is exempt until its own story.

## Out of scope

Homepage `/` and `/connect`. The choice board, the room grid, logo backgrounds, and any new dialogue.
