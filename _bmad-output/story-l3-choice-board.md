---
title: Onboarding choice board
type: story
id: L3
status: built
baseline: cursor/desktop-frame-l2-55cf
---

# L3: Onboarding choice board

**As** a learner picking a market **I want** the choices in a board **so that** a laptop is not a phone column with empty space beside it.

## Acceptance

- Given 1280 or wider, when a step has five, four or six choices, then they lay out five, four and three across. One choice stays a single tile on the left.
- Given 640 to 1279, when the choices render, then they are two-column row cards and an odd last card spans both.
- Given a phone, when the choices render, then they are one column of row cards.
- Given any card, then no line is truncated.
- Given a laptop, when steps 1 and 2 render, then the block sits in the vertical middle and the page can still scroll if the content is taller.
- Given step 3, then "Your seat" is a band and "Start my path" is right-aligned from `sm` up.
- Given the company marks, then the existing `CompanyLogo` tint props stay, because logo backgrounds ship on their own.

## Out of scope

Homepage, the room, and replacing layer tints.
