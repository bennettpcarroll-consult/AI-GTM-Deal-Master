---
title: Deal Room conversation workspace and seamless pre-room framing
type: story
id: U1
status: built
baseline: c465c8e
---

# U1: Deal Room conversation workspace and seamless pre-room framing

**As** a seller in a live enterprise simulation **I want** the Drill Brief, Live Deal Room, and Debrief to share one framed two-column workspace with a continuous conversation thread and a live Deal Sheet **so that** the meeting feels like a real deal room conversation with zero jarring layout jumps, exposed margins, or cryptic telemetry.

## Acceptance

- Given desktop (`lg`, 1024px and wider), when the learner views Drill Brief, Live Deal Room, or Debrief, then all three share the same `max-w-page` (`1440px`) framed two-column workspace (`bg-deep` outer canvas, `bg-paper` hairline-bordered panels, main stage left + Deal Sheet right rail) with zero layout snap between phases.
- Given the Deal Room top bar, then it aligns edge-to-edge with the two-column workspace below (`X` + context left, meeting progress centered, live signals pill anchored to the right edge).
- Given the Live Deal Room on desktop, then the sprawling 1440px floating avatar strip and the cryptic `1 CU` / `2 Opened, CU` Minutes box are retired and replaced by a sticky **Deal Sheet** right rail populated from Turn 1 with:
  1. **At the table** (vertical buying committee roster showing initials, full name/role, live posture badge, and active floor highlight),
  2. **Signals to win** (live MEDDPICC progress docking each buyer's verbatim proof quote directly beneath the signal when verified), and
  3. **Carried in** (prior meeting proof / guarded buyer when applicable, keeping the conversation stage unclogged).
- Given the Live Deal Room conversation surface, then prior exchanges remain readable in conversational order above the current active turn (`StageLine` using `.t-stage`), pairing the learner's move directly above the buyer's reply, with the Response Dock (`Your move`) aligned to the exact same inner width below.
- Given mobile (`< lg`, 373px–768px), then the room keeps a compact single-column layout with a tight presence strip and header dropdown so sticky chrome stays under 25% of viewport height and zero options clip or sit behind the header.
- Given `pnpm ci:local`, then `typecheck`, `curriculum:validate`, `test:rubric`, and `build` all pass, and BMAD CI learnings are written.
