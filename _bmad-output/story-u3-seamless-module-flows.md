---
title: Seamless desktop module flows, onboarding framing, and CI viewport coverage
type: story
id: U3
status: built
baseline: 5696008
---

# U3: Seamless desktop module flows, onboarding framing, and CI viewport coverage

**As** a learner moving from `/` through `/start`, `/path`, `/briefing`, `/concept`, the Deal Room, `/recap`, `/reps`, and `/review` **I want** every focused flow to share the same framed desktop workspace and edge-aligned top bar **so that** zero screens drop back into an enforced 560px vertical letterbox.

## Acceptance

- Given `StepBar` inside an adopted layout (`board` / `stage`), then Back/Close sits on the left rail, `ProgressBar` centers cleanly, and the right breadcrumb anchors flush to the right edge (`ml-auto`).
- Given `/start`, then the choice board sits inside a crisp `bg-paper` framed workspace card on desktop (`lg:bg-deep` canvas), keeping L1's neutral marks and `bg-deep` seat card intact.
- Given `QuestionFlow`, `/briefing`, `/concept/[tier]`, `/recap/[tier]`, `/reps`, `/review`, and `/challenge`, then all adopt `board` or `stage` desktop layouts (side-by-side Weak vs. Elite on Concept, two-column `.room-grid` Deal Memo on Recap, framed `max-w-options` cards on QuestionFlow/Briefing/Results).
- Given `scripts/viewport-check.cjs`, then live-site CI verifies `/start/`, `/path/`, and `/room/` across all 7 widths (`373` to `1920`) for zero overflow and zero T23 letterboxing.
- Given `docs/design-system.md` and `AGENTS.md`, then the unified spatial grammar and BMAD CI retrospective lesson are documented and locked into `tests/rubric/layout.test.ts`.
