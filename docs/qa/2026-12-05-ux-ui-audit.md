# Outside UX/UI audit, 2026-12-05

Source: an external end-to-end audit of dealmaster.tech (7 stages). Triaged with `docs/qa-method.md`: each finding reproduced in a local static build at 1440x900 and 390x844 (Snowflake x Banking & FSI, drill 1 played on the elite line), filtered against standing decisions, fixed as a class, and gated in `tests/rubric/ux-audit.test.ts`.

## Fixed

| Finding | Verified cause | Fix |
| --- | --- | --- |
| P0 Debrief names Henrik/Noor for buyers the room drew as Eleni/Tariq | Buyer proof used `firstNameForRole` (a bare hash); "How you left the room" re-assigned the cast over a different seat set | `castLookup` in `role-archetypes.ts`: the debrief looks every speaker up over the room's own seats and seed |
| P0 Ghost text over ledger rows when a signal verifies | `QuoteDock` landed at 20% opacity on top of the pill's label | Lands on the pill's right edge at 0% opacity |
| P0 Blank portrait frames | Portrait `src` ignored the base path (every portrait broken on the Pages QA build), and an image error before hydration left an empty frame | `publicAsset` for portraits; check `naturalWidth` after mount; fallback is a person glyph, never initials |
| P0 "Press Enter" dead | Enter was ignored whenever focus sat on a disclosure; a click on "See the elite move" left it there | Enter advances from a disclosure the pointer clicked (`enterAdvances`); keyboard users keep Enter to toggle |
| Solid ink CTAs beside gradient CTAs | Room Continue, Enter the room, debrief, recap, trophy, Settings used `bg-ink` pills | Primary is `.btn-lit`, secondary `.btn-quiet`; gate bans ink action pills |
| Three selection styles in setup | Teal tick and tint on step 3, black elsewhere | One `.choice` primitive and ink tick on all steps (ink marks selection) |
| Three icon containers in setup | Grey 32px tile, bare logo, teal 48px tile | One 48px `ChoiceTile` for glyphs and company marks |
| No setup progress on desktop | Progress sat in `w-full` inside the bar's auto-width column, so it was 0px wide | `flow-progress` wrapper |
| "Start my path" floats outside the card; briefing "Next" jumps | Footer followed content height on desktop; footer spanned the frame | `FocusScreen pinFooter`; footer aligned to the card column |
| Same receipt icon on every invoice line | One icon for every unit | Icon removed (labels only) |
| Pill-shaped text inputs | `rounded-panel` (16px) on a 40px field | New `field` radius (8px) on every text and search field |
| "DealMaster" vs "Deal Master"; "Compute & Cloud" vs "Compute & Cloud Infra" | Hand-typed brand text; landing renamed a layer to dodge truncation | `BrandMark` and `BRAND_NAME`; layer names come from curriculum and wrap |
| Letter "B" for Built-in vector search | `VendorBadge` fell back to an initial | Neutral status-quo glyph |
| Double frame on the speaking seat | Card border plus an ink ring on the face | Face keeps its normal ring |
| Card 3 shorter on the landing | Flex columns of uneven previews | Cards share a subgrid, so previews and headings align |
| Brief subtitle cut mid-word on /path | `truncate` on one line | Two-line clamp |
| Duplicate "Add path" on Settings | Header button and dashed card | Dashed card only, always shown |

## Not adopted

- Retire the gradient for a solid black primary: the gradient is the one action per view (standing rule). The fix went the other way.
- Landing footer: Benney removed it on purpose (2026-11-30); Connect lives at `/connect`.
- Explicit Continue on setup steps 1 and 2: a tap moves on by itself (standing decision). Progress now shows instead.
- "Switch path" next to the resume CTA, legend for teal Opened vs green Verified, positive badge on every good move: each adds words or chrome against the brevity rule; the inline verdict already confirms a good move.
- Dashed trophy cards and tab-specific card styles: dashed means unverified or locked across the app.
- `1 of 5` pill colliding with the divider: not reproduced at 1440x900 or 390; briefing and room share `StepBar`.
