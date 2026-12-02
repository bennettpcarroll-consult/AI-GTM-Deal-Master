# Story U8: Clean Category Cards on Onboarding Step 1

**Date:** 2026-12-01  
**Branch:** `u8/clean-category-cards`  
**Owner:** Antigravity (Onboarding Step 1 Review — `Screenshot_2026-12-02_at_12.45.54_pm.png`)

## Problem Statement

Showing all 23 vendor company pills directly on Step 1 (*What are you selling?*) added visual density before the learner even picked a category, when Step 2 (*Who do you sell for?*) already owns company selection with logos and taglines.

## Design Solution

1. **Pure category cards on Step 1 (`src/app/start/page.tsx`):** Remove company name pills from Step 1 cards, leaving icon tile + tick, category title (`item.display_name`), and a quiet company count (`{layerSeats.length} companies`) matching the clean two-line rhythm of Steps 2 and 3.
2. **Tighter desktop card height (`src/app/globals.css`):** Refine `.choice-board .choice` `min-height` from `11.5rem` to `9.5rem` on `lg+` so all 3 steps stay crisp and compact with zero excess bottom whitespace.
3. **CI gate (`tests/rubric/choice-board.test.ts`):** Lock in zero company pill lists on Step 1 while keeping full company visibility on Step 2.
