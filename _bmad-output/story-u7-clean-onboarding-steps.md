# Story U7: Single-Metric Onboarding Stepper (3 Step Capsules Only)

**Date:** 2026-12-01  
**Branch:** `u7/clean-onboarding-steps`  
**Owner:** Antigravity (Onboarding Review — `Screenshot_2026-12-02_at_12.41.18_pm.png`)

## Problem Statement

Onboarding (`/start`) previously showed up to three redundant representations of the same 3-step progress: the 3 numbered step capsules (`1 Category · 2 Company · 3 Industry`), a progress bar, and a `1 of 3` / breadcrumb counter.

## Design Solution

1. **Optional `center` slot in `StepBar` (`src/components/ui.tsx`):** Lets discrete named wizards place their step indicator directly in `.flow-bar-center` instead of stacking a redundant `ProgressBar` and count beside it.
2. **One progress metric on `/start` (`src/app/start/page.tsx`):**
   - Renders ONLY the 3 numbered step capsules (`1 Category`, `2 Company`, `3 Industry`) dead-center inside `.flow-bar-center` (in a crisp bordered pill on `lg+`, compact single row on mobile).
   - Completed steps flip to a profit-green check and show the picked value on `sm+` (`✓ Foundation Models`, `✓ OpenAI`) while staying short (`Category`, `Company`, `Industry`) on `< sm` phones so nothing wraps or overflows at `375px`.
   - Removes both the progress bar and the `1 of 3` / duplicate right-side breadcrumb from `/start`.
   - Keeps step items non-`<button>` `<span>` indicators so `scripts/phone-check.cjs` always clicks the first `.choice` card.
3. **CI gate (`tests/rubric/choice-board.test.ts`):** Locks in the 3 step capsules, bans `1 of 3` / `ProgressBar` duplication on `/start`, and preserves `phone-check.cjs` button ordering.
