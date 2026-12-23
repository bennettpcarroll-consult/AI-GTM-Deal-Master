import { z } from 'zod';
import au from '../../curriculum/regions/au.json';
import { ALL_VERTICAL_IDS, type VerticalId } from './curriculum/ids';
import { checked } from './curriculum/checked';

/**
 * The region pack (Round 13, T7: Benney 2026-12-14, "systematically across all of the verticals"). Each industry's own
 * rules in the region the deal is sold in, named, dated and sourced. Australia ships first; the region field lets a US
 * or EU pack join without touching the industries. Each rule was read at its source on the checked date; a rule whose
 * primary page refused a fetch cites the published summary that was read.
 */
const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const regionRuleSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9_]+$/),
    name: z.string().min(1),
    regulator: z.string().min(1),
    /** When the rule took effect or was published. */
    date: isoDay,
    /** What the rule says, in one line. */
    says: z.string().min(1),
    /** What a buyer will ask a seller for because of it. */
    asks: z.string().min(1),
    source: z.object({ name: z.string().min(1), url: z.string().url() }).strict(),
    /** The day the source was read. */
    checked: isoDay
  })
  .strict();
export type RegionRule = z.infer<typeof regionRuleSchema>;

export const regionPackSchema = z
  .object({
    region: z.string().regex(/^[A-Z]{2}$/),
    label: z.string().min(1),
    note: z.string().min(1),
    rules: z.array(regionRuleSchema).min(1),
    industries: z.record(
      z.enum(ALL_VERTICAL_IDS),
      z.object({ rules: z.array(z.string()).min(3), carry: z.string().min(1) }).strict()
    )
  })
  .strict();
export type RegionPack = z.infer<typeof regionPackSchema>;

let cached: RegionPack | undefined;
/** The pack every path plays in today: Australia. */
export function loadRegion(): RegionPack {
  cached ??= checked(regionPackSchema, au);
  return cached;
}

/** An industry's rules, most decisive first. */
export function rulesFor(verticalId: VerticalId, pack: RegionPack = loadRegion()): RegionRule[] {
  const ids = pack.industries[verticalId]?.rules ?? [];
  return ids.map((id) => pack.rules.find((rule) => rule.id === id)!).filter(Boolean);
}
