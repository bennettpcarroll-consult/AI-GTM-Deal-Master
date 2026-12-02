# Story U11: Side Capsule Visual Hierarchy (SeatStrip & Path Right Rail)

## Problem
On `/path` desktop (`1440×900`), the `SeatStrip` ("You sell for …") side capsule rendered the seller value proposition in `t-body font-semibold text-charcoal` (16px bold) squeezed horizontally beside the `Brief 1/5` pill and chevron. This caused:
1. Oversized, heavy value-prop typography in a secondary 288px side rail, competing with the main stage.
2. Narrow text column (~150px) forcing awkward 3–4 line wraps while the `Brief` pill floated in the vertical middle.
3. Inconsistent padding (`p-4` on `SeatStrip` vs `p-5` on `Active account`).

## Solution
Restructure `SeatStrip` (`src/components/seat-strip.tsx`) into a calm, editorial vertical stack matching premium SaaS side-rail hierarchy:
- **Header row**: `YOU SELL FOR` (`t-label`) on the left, `Brief X/Y` pill + `ChevronRight` on the right.
- **Company anchor**: `{brief.seat.name}` in `t-body font-semibold text-ink`.
- **Value proposition**: `{brief.seat.value}` in `t-small text-slate leading-relaxed` across the full card width.
- **Consistent rail rhythm**: Align padding (`p-4`) across both `SeatStrip` and `Active account` in `src/app/path/page.tsx`.

## Verification
- `pnpm ci:local` passes 100%.
- Headless Chrome screenshot at `1440×900` confirms clean hierarchy, full-width value prop, and zero clipping.
