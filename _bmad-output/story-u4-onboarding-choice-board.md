---
title: First-principles onboarding choice board with zero cut-off companies and zero vertical void
type: story
id: U4
status: built
baseline: 6827c1f
---

# U4: First-principles onboarding choice board

**As** a seller choosing my AI category, company, and target industry **I want** every category card to show all companies in full inside a balanced, top-anchored grid **so that** no company is hidden behind `+2` / `+1`, no title wraps clumsily inside a cramped 5-across ribbon, and the viewport feels intentional rather than empty.

## Acceptance

- Given Step 1 (`What are you selling?`), then every one of the 23 companies across all 5 categories is visibly rendered by name inside its category card — zero `+2` / `+1` truncation (`companiesLine` is removed from Step 1).
- Given desktop (`lg`, 1024px and wider), then `.choice-board` never squeezes 5 cards into a cramped 5-across row (`repeat(5, ...)` is retired). Instead:
  - 5, 6, or 3 items lay out in a generous **3-column grid** (`~390px` per card),
  - 4 or 2 items lay out in a generous **2-column grid** (`~595px` per card),
  - 1 item sits cleanly sized on the left (`24rem`).
- Given every onboarding card, then the icon/logo and selection indicator (`Tick`) sit cleanly in the card's top header row (`justify-between`) rather than stealing right-side padding with `position: absolute`, giving titles, taglines, veto holders, and company chips 100% of the card width.
- Given desktop (`lg+`), then the onboarding workspace anchors cleanly near the top below `StepBar` (no `lg:my-auto` floating gap) and shows a crisp 3-step navigation strip (`1 Category`, `2 Company`, `3 Industry`) with completed steps clickable.
- Given visual verification at `1440×900` and `390×844` plus `pnpm ci:local`, then zero companies are hidden, zero overflow occurs, and all rubric gates pass.
