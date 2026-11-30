import { COLOR } from './tokens';

/** Named colour roles for inline styles (data-driven colours). Values come from src/lib/tokens.ts; never add a hex here. */
export const BRAND = {
  ink: COLOR.ink,
  slate: COLOR.slate,
  deep: COLOR.deep,
  paper: COLOR.paper,
  hairline: COLOR.hairline,
  valueInk: COLOR.value.ink,
  profit: COLOR.profit.DEFAULT,
  profitInk: COLOR.profit.ink,
  profitSoft: COLOR.profit.soft,
  leak: COLOR.leak.DEFAULT,
  leakInk: COLOR.leak.ink,
  leakSoft: COLOR.leak.soft,
  people: COLOR.people.DEFAULT,
  peopleInk: COLOR.people.ink
} as const;

/** Each pillar's solid unit-header colour: vivid, never brown, and dark enough for white text. Identity only, never an action. */
export const PILLAR_BAND: Record<1 | 2 | 3 | 4, string> = {
  1: COLOR['brand-ink'].orange,
  2: COLOR.work.ink,
  3: COLOR.people.ink,
  4: COLOR.scale.ink
};

/** Soft washes behind each pillar. */
export const PILLAR_TINT: Record<1 | 2 | 3 | 4, string> = {
  1: COLOR.value.soft,
  2: COLOR.work.soft,
  3: COLOR.people.soft,
  4: COLOR.scale.soft
};

/** Accent per skill family, using the pillar ink shades. */
export const FAMILY_COLOR: Record<string, string> = {
  fundamentals: COLOR.work.ink,
  meddpicc: COLOR.value.ink,
  consumption: COLOR.people.ink,
  executive: COLOR.scale.ink
};

export const FAMILY_TINT: Record<string, string> = {
  fundamentals: COLOR.work.soft,
  meddpicc: COLOR.value.soft,
  consumption: COLOR.people.soft,
  executive: COLOR.scale.soft
};

/** One colour pair per value-chain layer, by stack_order, so each market has its own symbol colour. */
export const LAYER_STYLE: Record<number, { tint: string; ink: string }> = {
  1: { tint: COLOR.work.soft, ink: COLOR.work.ink },
  2: { tint: COLOR.people.soft, ink: COLOR.people.ink },
  3: { tint: COLOR.scale.soft, ink: COLOR.scale.ink },
  4: { tint: COLOR.value.soft, ink: COLOR.value.ink },
  5: { tint: COLOR.profit.soft, ink: COLOR.profit.ink }
};
