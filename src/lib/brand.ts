import { CATEGORY_COLOR, COLOR } from './tokens';

/** Named colour roles for inline styles (data-driven colours). Values come from src/lib/tokens.ts; never add a hex here. */
export const BRAND = {
  ink: COLOR.ink,
  slate: COLOR.slate,
  deep: COLOR.deep,
  paper: COLOR.paper,
  hairline: COLOR.hairline,
  profit: COLOR.profit.DEFAULT,
  profitInk: COLOR.profit.ink,
  profitSoft: COLOR.profit.soft,
  leak: COLOR.leak.DEFAULT,
  leakInk: COLOR.leak.ink,
  leakSoft: COLOR.leak.soft
} as const;

export interface CategoryPalette {
  band: string;
  ink: string;
  tint: string;
}

/**
 * One distinct colour palette per technology stack category (6 slots: 5 active AI stack layers + 6th ready).
 * Anchors the chosen category path across the entire platform; never overlaps profit green or ambiguous orange.
 */
export const LAYER_STYLE: Record<number, CategoryPalette> = {
  1: { band: CATEGORY_COLOR.compute.band, ink: CATEGORY_COLOR.compute.ink, tint: CATEGORY_COLOR.compute.soft },
  2: { band: CATEGORY_COLOR.models.band, ink: CATEGORY_COLOR.models.ink, tint: CATEGORY_COLOR.models.soft },
  3: { band: CATEGORY_COLOR.data.band, ink: CATEGORY_COLOR.data.ink, tint: CATEGORY_COLOR.data.soft },
  4: { band: CATEGORY_COLOR.harness.band, ink: CATEGORY_COLOR.harness.ink, tint: CATEGORY_COLOR.harness.soft },
  5: { band: CATEGORY_COLOR.agents.band, ink: CATEGORY_COLOR.agents.ink, tint: CATEGORY_COLOR.agents.soft },
  6: { band: CATEGORY_COLOR.platform.band, ink: CATEGORY_COLOR.platform.ink, tint: CATEGORY_COLOR.platform.soft }
};

/** Canonical lookup for any active path's category palette. */
export function categoryStyle(stackOrder?: number): CategoryPalette {
  return (stackOrder ? LAYER_STYLE[stackOrder] : undefined) ?? LAYER_STYLE[1]!;
}
