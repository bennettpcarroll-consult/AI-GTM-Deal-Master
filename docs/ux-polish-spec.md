> **Historical (added 2026-12-04, PR 168, since applied).** This was a one-off handoff spec. It is superseded by `AGENTS.md` and `docs/design-system.md`; do not execute it.

# DealMaster UX/UI Polish Spec — Antigravity Handoff

## Context & Guardrails
We are tightening the visual cohesion, layout geometry, and pixel accuracy of **DealMaster** (`https://dealmaster.tech/path/`) across five routes: `/path/`, `/skills/`, `/competition/`, `/settings/`, and `/room/3/drill-1/`.

**Non-negotiable constraints:**
- **Preserve core architecture:** Keep the existing navigation structure, 4-pillar progression, Living Table Deal Room flow, and data model intact. Do not redesign screens from scratch.
- **Keep build clean:** Must pass local `pnpm dev` and static GitHub Pages production build with zero TypeScript, lint, or console errors.
- **Execute in two clean commits (or two sequential passes):**
  - **Pass 1 (Tonight — Shell Lock, Primitives & Bugs):** Header rail, progress/badge primitives, avatar/math bugs, single-click nav fix.
  - **Pass 2 (Grid Real Estate & Typography Polish):** Harmonized `1120px` canvas, orphan grids, subtitle truncation, icon frames, and Drill Room viewport framing.

---

## Pass 1 — Shell Lock, Shared Primitives & Trust-Breaking Bugs

### 1. Unified 64 px `PageHeader` Across All Sidebar Views + Locked Drill Top Bar
- **Problem:** `/path/` has no top page header (`PILLAR 01` starts at `y=0`), `/skills/` is left-heavy (`H1` + tall context pill), `/competition/` flips the context pill to the right (`Selling for [Mistral]`), and `/settings/` drops the context pill for a solid black `+ Add path` button. Inside `/room/3/drill-1/`, clicking **Enter the room** turns `PILLAR 03 · DRILL 1 OF 3` from purple to muted gray and hides `Deal setup` on the right.
- **Implementation:**
  - Create one shared `PageHeader` component mounted at the top of `/path/`, `/skills/`, `/competition/`, and `/settings/`:
    - `height: 64px`, `display: flex`, `align-items: center`, `justify-content: space-between`, `border-bottom: 1px solid var(--hair)`.
    - **Left slot:** Page `<h1>` (`24px`, weight `600/700`) + standardized `32px`-height active-deal context pill (`Mistral × Insurance` or active cluster pill) with uniform vertical alignment.
    - **Right slot:** Single `36px`-height action slot (consistent hierarchy: solid ink for primary creation CTA like `+ Add path`, `1px` bordered neutral for secondary actions like `Export card`).
  - On `/competition/`, move the active company/cluster context (`Mistral` / `Foundation Models`) into the standard left slot instead of right-aligning `Selling for [Mistral]`.
  - On `/room/3/drill-1/`, freeze the top bar across **Drill Briefing** and **Active Question** states: keep `PILLAR 03 · DRILL 1 OF 3` the same accent color and keep the `Deal setup` trigger persistently visible on the right.

### 2. Fix `Sana` / `Priya` Avatar Swap & Lazy-Load Placeholder Flash
- **Problem:** On `/path/` (`HOLDS THE VETO` right rail), `Sana` (`Chief Underwriting Officer`) renders as a blank gray circle until hovered, then displays the portrait of the man with glasses—who is `Priya` (`Head of Underwriting Operations`) on `/room/3/drill-1/`, where `Sana` is a blonde woman.
- **Implementation:**
  - Bind stakeholder avatars strictly by immutable stakeholder ID (not array index or positional fallback).
  - Verify the canonical portrait mapping for `Sana` vs. `Priya` across both Path and Drill Room data sources.
  - Preload stakeholder avatar assets on `/path/` mount so no blank gray circle flashes before hover.

### 3. Unify Progress Bars & Fix Counter-vs-Bar Math Bugs
- **Problem:** The same `11/22 signals verified` metric renders as 2/4 green segments on Path's left sidebar, a thin black segmented line on Path's Mistral right card, and a continuous 50% green bar on Settings. Additionally:
  - On `/path/`, `PILLAR 03 · CONSUMPTION ARCHITECT` reads `0/4` completed while 2 of 4 white segments are filled.
  - On `/skills/`, `Enterprise Closer` displays `17 / 24` skills proven with `"5 more skills proven to reach Deal Master"` (implying 22, not 24) and a green bar stopped around ~55–60% instead of ~71%.
- **Implementation:**
  - Standardize on **two** progress primitives and retire the thin black segmented line:
    1. `SegmentedProgress`: strictly for discrete step counts (`0/4` pillar drills, `0/5` drill beats). Bind filled segment count strictly to the same `completedCount` value displayed in the label.
    2. `MasteryBar`: continuous `6px`-height rounded bar strictly for percentage mastery (`11/22` signals verified on both Path and Settings; `17/24` skills on Skills).
  - Derive both the progress bar width (`completed / total * 100%`) and the `"X more skills..."` threshold copy from one shared selector so counter, copy, and bar fill can never drift.

### 4. Unify Status Badges (`StatusPill`)
- **Problem:** Active deal status alternates between `● In deal` (pink/red pill with dot on Path and Competition selector cards) and `In this deal` (plain pill without dot on Competition battlecard header). `Best case` renders with a green trend icon + green text on Path's left sidebar, but as a plain neutral gray pill on Settings and Drill's `DEAL LEDGER`.
- **Implementation:**
  - Create one `StatusPill` component with strict variants:
    - `in-deal`: always renders `● In deal` with identical dot, padding, radius, and tint everywhere.
    - `forecast`: always renders the semantic trend icon + tint (`Best case`) consistently across Path, Settings, and Drill Ledger.

### 5. Fix Double-Click Navigation Quirk
- **Problem:** Clicking left-sidebar links (`Skills`, `Competition`, `Settings`) and the `UP NEXT` node on `/path/` required a second click after initial hover/focus before routing triggered.
- **Implementation:**
  - Inspect sidebar link items and the `UP NEXT` node for hover-card/tooltip overlays, `onFocus` state mutations, or custom `onClick` wrappers that swallow the first pointer event.
  - Ensure native anchor/router links navigate cleanly on the first click.

---

## Pass 2 — Real Estate Balance, Orphan Grids & Typography Polish

### 6. Harmonize Container Max-Width Across All Sidebar Screens
- **Problem:** `/path/` uses a narrow ~40% center column flanked by sticky sidebars that float over blank gray canvas when scrolling, while `/skills/`, `/competition/`, and `/settings/` drop the right rail and stretch cards ~1.7× wider.
- **Implementation:**
  - Lock left navigation rail at `228px`.
  - Wrap the main content area of **all four** sidebar routes in a single shared container (`max-width: 1120px`, `padding: 32px 40px`).
  - Inside `/path/`, allocate a `minmax(560px, 2fr) minmax(280px, 1fr)` split within that `1120px` shell so Path feels proportionate to sibling tabs rather than narrow.

### 7. Eliminate Competition's 5-into-4 Orphan Grid & Subtitle Truncation (`/competition/`)
- **Problem:** 5 competitors (`OpenAI`, `Anthropic`, `Google`, `Cohere`, `Open weights`) in a 4-column grid strand `Open weights` alone on row 2 (75% blank row) and truncate every subtitle (`The mod...`, `Gemini bundled into ...`). Also, `WHERE YOU WIN` bolds only its first bullet while `WHERE THEY'LL HIT YOU` leaves all bullets regular weight.
- **Implementation:**
  - Replace the 4-column selector grid with either a clean 5-item horizontal tab strip (competitor name + `● In deal` dot) or a balanced responsive grid (`repeat(auto-fit, minmax(220px, 1fr))` / 3+2 row) that displays full subtitles without ellipsis truncation.
  - Give `WHERE YOU WIN` and `WHERE THEY'LL HIT YOU` identical bullet formatting (e.g., bold 3–5 word lead-in + regular body text on every bullet in both columns).

### 8. Fix Skills Truncation & Mistral Logo Framing (`/skills/`)
- **Problem:** `Consumption selling` truncates `6 left · Pricing unit fluen...` despite abundant horizontal width; the pixelated Mistral logo is oversized inside the header pill and lacks the rounded icon container used by the adjacent `Daily reps` card.
- **Implementation:**
  - Remove the overly narrow `max-width` on the category metadata column so `Pricing unit fluency` displays cleanly without ellipsis.
  - Wrap the Mistral mark in the exact same rounded icon container as `Daily reps` and replace the pixelated raster logo with a crisp SVG.

### 9. Complete Settings 2×4 Grid & Normalize Vendor Marks (`/settings/`)
- **Problem:** 7 path cards in a 2-column grid strand `Harvey × Law Firms` alone on row 4; vendor marks mix crisp vectors (`LangChain`, `Arize`), a pixelated raster (`Mistral`), and a soft circular gradient (`Wonderful`).
- **Implementation:**
  - Render a dashed `+ Add path` card in slot 8 so the grid forms a clean, symmetrical 2×4 rectangle.
  - Place every vendor logo inside a uniform `36×36px` rounded container (`border-radius: 8px`, `padding: 6px`, `1px` subtle border, `object-fit: contain`) so mixed logo geometries align visually.

### 10. Frame the Active Drill Room & Equalize Stakeholder Cards (`/room/3/drill-1/`)
- **Problem:** Both Drill Briefing and Active Drill leave 30–35% blank gray canvas at the bottom of the desktop viewport; `Priya`'s 3-line title (`Head of Underwriting Operations`) stretches the 4-card stakeholder row unevenly against `Leila` and `Idris` (1 line); `Enter the room` uses a loud multi-stop orange-purple-cyan gradient.
- **Implementation:**
  - Apply `min-height: calc(100vh - 64px)` layout framing (vertically balanced Briefing container and comfortable spacing in Active Drill) to remove the bottom void.
  - Standardize stakeholder card titles to max 2 lines (`-webkit-line-clamp: 2`, `line-height: 1.25`) so all 4 cards have even vertical density.
  - Calm the `Enter the room` button to the platform's primary ink or deep brand accent fill.

---

## Mandatory Browser Verification Checklist (Run Before Opening PR)
Inspect each route locally at both **`1440×900`** and **`1280×800`** after `pnpm dev`:
- [ ] Click rapidly between `Path` → `Skills` → `Competition` → `Settings` → `Path`: header height (`64px`), title baseline, and context pill position do not bounce by even `1px`, and every link activates on **first click**.
- [ ] On `/path/`: `PILLAR 03` counter matches filled segments; `Sana` loads immediately with her correct portrait (matching Drill Room).
- [ ] On `/skills/`: `Enterprise Closer` counter, `"X more..."` copy, and green bar width agree mathematically; `Consumption selling` does not truncate prematurely; Mistral icon matches `Daily reps` framing.
- [ ] On `/competition/`: zero orphaned single-card row; zero truncated competitor subtitles; `● In deal` matches Path; `WHERE YOU WIN` and `WHERE THEY'LL HIT YOU` have symmetric bullet typography.
- [ ] On `/settings/`: clean 2×4 grid with slot-8 `+ Add path` card; all vendor marks sit in uniform `36×36px` frames; `Best case` and `11/22` bar match Path.
- [ ] On `/room/3/drill-1/`: clicking `Enter the room` keeps top-bar color and `Deal setup` unchanged; all 4 stakeholder cards align cleanly; lower viewport has no awkward 30%+ void.
- [ ] `pnpm build` succeeds cleanly with zero console errors.
