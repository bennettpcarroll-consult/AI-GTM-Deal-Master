# Design system

Benney, 2026-11-30: "a rigorous structure on sizes, spacing, font formats and colour schemes throughout." Text must scale in proportion from a phone to a full-screen desktop, and nothing shifts size from screen to screen.

**One source of truth:** `src/lib/tokens.ts`. `tailwind.config.ts` builds the theme from it and *replaces* Tailwind's default colours, font sizes, radii, shadows and max widths, so an off-system class (`text-sm`, `rounded-lg`, `bg-red-500`) does not exist. `tests/rubric/design-system.test.ts` fails CI on anything off-scale. When a screen needs a value the scale lacks, add a named token with a one-line reason. Never write an arbitrary class, and never loosen the gate.

## 1. Frame, then measure

A frame is how wide the screen may be. A measure is how wide the text stays. The frame is wide. Text is measured separately.

| | Token | Used by |
| --- | --- | --- |
| Page frame | `.page` and `max-w-page` 1440 | Landing and Connect keep `.page` (gutters 24 / 40 / 64). From `lg` (1024), an adopted app screen uses the same 1440 frame: gutter 20 below 640, 32 from `sm`, 40 from `lg`, 64 from `xl`. The frame stops growing at 1440, so 1920 is a centred frame. |
| Reading measure | `max-w-column` 560 | Running text, and the whole screen below `lg`. A narrow block inside a wide frame carries `data-measure`. |
| Stage | `max-w-stage` 736 (`46rem`) | The spotlight pull-quote. |
| Options | `max-w-options` 896 (`56rem`) | The move cards. |
| Rail | `max-w-rail` 288 (`18rem`) | Compact secondary rail token. |
| Sheet | `max-w-sheet` 352 (`22rem`) | The Deal Sheet right rail (At the table + Signals to win + Carried in) beside the conversation table on `xl+`. |
| Nav | `max-w-nav` 240 (`15rem`) | The desktop hub sidebar (`AppShell` `.hub-grid` from `lg` up; mobile bottom tab bar stays `< lg`). |

`SCREENS` in `src/lib/tokens.ts` pins the breakpoints the tests read: `sm` 640, `lg` 1024, `xl` 1280, `wide` 1440. Phone is the base. Desktop is the phone layout plus columns, never a second product. On desktop (`lg+`), every app workspace (`AppShell` hubs and `FocusScreen` `board`/`stage` flows) sits on a subtle `bg-deep` (`#F4F5F7`) outer canvas framing hairline-bordered `bg-paper` (`#FFFFFF`) panels so margins are intentional and zero screens drop into a 560px desktop letterbox.

The page is not locked to the viewport height. `min-h-dvh` lets a screen fill the window; content still reflows at 200% zoom and with long lines (WCAG 1.4.10). Nothing uses `h-dvh` to pin the options on screen.

## 2. Type: one family, five roles (Round 10)

One sans (Geist, 400 and 500) runs every screen. Each role is fluid: it grows from a 375px phone to a 1440px laptop and is **capped** above that. Line height and tracking travel with the size. Components use the `t-*` roles in `globals.css` (or the role's size, `text-body` or `text-small`, with a weight) and never set a size.

| Role | Phone → laptop (px) | Use |
| --- | --- | --- |
| `t-display` | 36 → 44 | One per page at most |
| `t-title` | 28 → 32 | Screen title, the anchor |
| `t-heading` | 20 → 22 | Section or card head, a name, a number in a tile (`tabular-nums`) |
| `t-body` | 16 | Body copy; medium weight for row and option titles |
| `t-small` | 13 → 14 | Secondary lines, meta, chips, sentence-case section names |

Outside the ramp, one job each:
- `t-stat` (56 → 64): the debrief's one score.
- `t-stage` (27 → 36, Instrument Serif): words a person says on the table. The serif appears only there, on the meeting title card (the one signature moment), and on the front door's sample line.
- `t-brand` and the hero sizes: the front door.

**No uppercase kickers.** A section names itself in sentence case with `t-small font-medium` or a title, or not at all. Colour never decorates a label; a badge (veto, proven) keeps its tint.

**Front door only (`HERO` in tokens.ts).** `marque` (the headline, one size for the whole line), `scene` (a scene's headline), `scene-phone` (both on a phone), `category` (what this is, in the header) and `line` (the words said). Each caps on viewport *height* as well as width, `clamp(rem, min(vw, vh), rem)`, so a short laptop keeps the words, the people and the moves on one screen.

Rules the tests enforce (`design-system.test.ts`, `kit.test.ts`): the ramp display > title > heading > body > small descends at both ends; no retired role, no uppercase, the serif only where words are spoken; no role grows more than 40% from phone to laptop; every fluid size is capped; no `text-[…]` or Tailwind default size anywhere.

## 3. Spacing: a 4px grid

Allowed steps: `0.5 1 1.5 2 3 4 5 6 8 10 12 16 20 24` (2 to 96px). Half steps such as `2.5` and `3.5` are off the grid. Named tokens cover jobs the grid can't express, each with one reason:

| Token | Value | Job |
| --- | --- | --- |
| `tap` | 44px | Touch target (`min-h-tap`, the room's top bar) |
| `icon-inset` | 10px | `-ml-icon-inset` puts a 44px icon button's glyph on the rail |
| `nav` | 112px | Clearance above the fixed tab bar |
| `node` | 72px | A path node |
| `presence` | 56px | A desktop seat at the table |
| `safe` | max(safe area, 12px) | The tab bar's bottom padding |
| `section` | clamp(40px, 8vh, 96px) | Vertical rhythm of a marketing section |
| `stack` | clamp(24px, 5vh, 64px) | The gap between the front door's hero blocks |

Rhythm: 4 to 8 inside a component, 12 to 16 between related items, 24 to 32 between groups, and `section` between page sections.

## 4. Radius

`xs` 4 (a bubble's tail corner) · `sm` 8 (small keys and tiles) · `field` 8 (text and search inputs: never a pill, so a field never reads as a button) · `tile` 12 (40px icon tiles, menu rows) · `panel` 16 (rows, headers, panels, sheets) · `bubble` 20 (chat bubbles, large tiles) · `card` 28 (the one floating card) · `full` (nodes, pills, buttons).

## 5. Colour: one job each

Every hex lives in `src/lib/tokens.ts` (`COLOR`). The brand mark's source (`src/components/logo.tsx`) is the only exception, because `scripts/brand-assets.cjs` parses it, and `tests/rubric/brand.test.ts` checks it matches the tokens. Data-driven inline colours go through `src/lib/brand.ts`, which reads the tokens.

| Token | Job |
| --- | --- |
| `paper`, `deep`, `deep-hover`, `muted` | Surfaces, panel, hover, disabled |
| `ink`, `charcoal`, `slate` | Text, strong secondary, secondary |
| `rule`, `rule-strong`, `hairline` | Dividers and borders |
| `brand.*` | The action gradient: one per view (`.btn-lit`, the current node, the mark's arrow) |
| `brand-ink.*` | The deeper gradient for text and hand-drawn marks on white (`.text-gradient`) |
| `profit` | Done, progress, verified proof |
| `leak` | Misses and red flags |
| `value`, `work`, `people`, `scale` | Pillar identity only, never an action. People violet is never a UI accent |

Onboarding is neutral: company marks sit on paper, and glyph tiles and the seat card use deep and ink. `LAYER_STYLE` stays on Competition and the market briefing. Concept and Recap keep their pillar colours.

## 6. Depth

`shadow-card` (the one floating card), `shadow-float` (menus, popovers), `shadow-lift`, `shadow-fade` (a sticky footer), and the path's key shadows (`key-profit`, `key-muted`, `key-action`, each with a `-pressed` state).

## 7. Motion

One easing, one duration scale, in `MOTION` inside `src/lib/tokens.ts`. Tailwind's `transitionDuration`, `transitionTimingFunction` and the rise, drop and pop animations are built from it. A component uses `duration-rise` or `ease-settle`, or a style whose millisecond value is read from `MOTION`. Never `duration-[220ms]` and never a handwritten millisecond.

| Token | Value | Use |
| --- | --- | --- |
| `ease.settle` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Rise, morph, unfold |
| `ease.out` | `ease-out` | Fades |
| `dur.instant` | 100ms | Press feedback |
| `dur.quick` | 160ms | Drop, option fade-out |
| `dur.morph` | 220ms | A tapped option becomes the bubble |
| `dur.rise` | 240ms | Bubble, read, option entry |
| `dur.pop` | 320ms | Posture, signal pill, a verbatim quote settling into the record (`animate-dock-settle`) |
| `dur.dock` | 300ms | The quote flying to its pill |
| `dur.bar` | 500ms | Meeting and course bars |
| `beat.*` | See `tokens.ts` | The deal room's reveal. Dwells scale so a turn stays under 3,500ms |

### Choreography (motion pass, 2026-12-08)

One vocabulary outside the room, all CSS, built from `MOTION.choreo` and `MOTION.beat.stagger`. `tests/rubric/motion.test.ts` gates it.

| Move | How | Where |
| --- | --- | --- |
| A screen fades in | `animate-enter` on AppShell's `<main key={pathname}>`, opacity only (a transform there would re-anchor every fixed action rail) | Every hub screen |
| A list cascades | `cascade` on the parent: children rise one `beat.stagger` apart, capped at `choreo.cascadeMax` | Briefing cards, Brief, Rivals, signals, debrief and recap bands, metric strip, room temperature |
| A press gives | `scale-press` (`choreo.press`) at `dur.instant` on every `.btn-*` and `.choice` | Everywhere |
| A number is a key | `.keycap` inside a `.choice`: hover inks it, a pick fills it ink | Room moves, quiz checks |
| An answer lands | `.choice[data-state=right]` lifts (`animate-land`), `wrong` says a small no (`animate-nudge`), the key fills green or red | Every quiz on every path |

Rules: CSS only, no animation library; opacity and transform only; no hand-written delay; never more `transition-all`.

`prefers-reduced-motion: reduce` collapses every animation and transition to 1ms, drops every delay and the press. The reveal keeps the same order and halves the dwells. Nothing in the product uses a timer, a gauge or confetti as a game mechanic.

## How to change it

1. Need a new value? Add it to `src/lib/tokens.ts` with a one-line reason, then use the class.
2. Run `pnpm test:rubric`. The design-system gate names each file and class that is off-scale.
3. Check the screen at 390, 1440 x 900 and 1920 x 1080 before merging.
