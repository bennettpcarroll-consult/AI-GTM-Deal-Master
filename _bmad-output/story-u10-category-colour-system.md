# Story U10: System-Level Category Path Colour Architecture

**Date:** 2026-12-01  
**Branch:** `u10/category-colour-system`  
**Owner:** Antigravity (Platform Colour Coordination Overhaul)

## Problem Statement

Screenshots (`2.10.21 pm`, `2.10.31 pm`, `2.18.33 pm`, `2.20.12 pm`) exposed an incoherent colour hierarchy across the platform:
1. The technology stack category selector (`/start` Step 1) rendered all 5 categories in dull, undifferentiated grey.
2. Market Briefing switched `Compute & Cloud Infra` to Cobalt Blue, then `/path` abruptly flipped Pillar 01's header band to an ambiguous orange (`PILLAR_BAND[1]`), with stray orange also appearing on streaks, Deal Room target badges, `Opened` signals, recap notices, skills rows, and mastery badges.
3. Layer 5 (`Vertical Agents`) previously reused `COLOR.profit` green, colliding directly with completed modules and verified proof.

## Design Solution

Establish a strict, platform-wide 3-job colour architecture rooted in `src/lib/tokens.ts` and `src/lib/brand.ts`:

1. **6 Distinct Category Path Palettes (`CATEGORY_COLOR` in `src/lib/tokens.ts`, `LAYER_STYLE` & `categoryStyle()` in `src/lib/brand.ts`):**
   - `1` Compute & Cloud Infra → **Cobalt Blue** (`#1F6FD1` / `#E8F2FF`)
   - `2` Foundation Models → **Royal Violet** (`#7C3AED` / `#F3EDFF`)
   - `3` Data & Context → **Deep Ocean Cyan** (`#0E7490` / `#E6F6FA`)
   - `4` Agentic Harness → **Deep Indigo** (`#4338CA` / `#EEF0FF`)
   - `5` Vertical Agents → **Deep Berry** (`#BE185D` / `#FCEBF3`)
   - `6` Reserved 6th category slot → **Steel Slate** (`#334155` / `#EEF2F6`)
   - All 6 pass WCAG AA (≥ 5.0:1 contrast with white text on `band` and `ink` text on white/`soft`), with zero overlap with profit green (`#0B9F6E`), leak red (`#F03E3E`), or ambiguous orange.
2. **Anchored evenly across every UI screen:**
   - `/start` Step 1: every category card wears its own `categoryStyle(item.stack_order)` icon tile (and active accent when selected); Step 2 keeps neutral `CompanyLogo`; Step 3 anchors the selected category colour on industry tiles.
   - `/briefing` (`market-lesson.tsx`): header, callout, and priority skill tiles anchor to `categoryStyle(cluster.stack_order)`.
   - `/path` (`path/page.tsx`): unit headers across all pillars wear `categoryStyle(cluster.stack_order).band` (removing ambiguous orange `PILLAR_BAND[1]`), locked pillar icons wear `style.ink`, and the active account rail tags the category in `style.ink`.
   - `/concept/[tier]` (`concept-page.tsx`), `/room/[tier]/[mode]` (`room-session.tsx` + `deal-sheet.tsx`), `/recap/[tier]` (`recap-page.tsx`): icon tiles, kickers, live move goal pill, and in-progress `Opened` signals all inherit `categoryStyle(cluster.stack_order)`.
   - `AppShell`, `/skills`, `/reps`, `MasteryBadge` (`ui.tsx`), `/competition`: eliminated stray orange (`value-ink` / `value-soft`) across streaks, daily reps, certified badges, and active path indicators.
3. **Strict colour job separation:**
   - **Category colour** = your chosen technology stack path identity everywhere.
   - **Brand gradient (`.btn-lit` / `.action-lit`)** = the single primary action signal per view.
   - **Profit green (`#0B9F6E`)** = completed modules, progress fill, and verified buyer proof only.
   - **Neutral ink/slate/paper/deep** (+ leak red strictly for red flags / guarded posture / misses) = everything else.
