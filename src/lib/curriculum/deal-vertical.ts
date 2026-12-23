import type { DealVertical, Scenario, SeatDeal, Vertical } from './schema';

/**
 * The deal as one pillar plays it. With a company seat, the seat's lines sit over the path's at each level
 * (base, pillar, drill). A path override still beats the seat's line one level up, so the loader requires a
 * seat to fork a signal again at every override where the path plays it: a forked signal never falls back.
 */
export function dealVertical(vertical: Vertical, scenario: Scenario, tier: number, drillIndex?: number, seat?: SeatDeal, rivalLine?: string): DealVertical {
  const { deal } = scenario;
  const pillarKey = String(tier);
  const drillKey = drillIndex === undefined ? undefined : `${tier}.${drillIndex + 1}`;
  const pillar = deal.tier_overrides?.[pillarKey];
  const drill = drillKey ? deal.tier_overrides?.[drillKey] : undefined;
  const seatPillar = seat?.tier_overrides?.[pillarKey];
  const seatDrill = drillKey ? seat?.tier_overrides?.[drillKey] : undefined;
  return {
    ...vertical,
    ...deal,
    // Per skill: a seat's strong line replaces the path's, while the path's account buyer line stays unless the seat writes its own.
    rep_overrides: Object.fromEntries(
      [...new Set([...Object.keys(deal.rep_overrides ?? {}), ...Object.keys(seat?.rep_overrides ?? {})])].map((key) => {
        const { later, ...own } = { ...deal.rep_overrides?.[key], ...seat?.rep_overrides?.[key] };
        return [key, later && tier === 4 ? later : own];
      })
    ),
    buyer_reveals: withRival({ ...deal.buyer_reveals, ...seat?.buyer_reveals, ...pillar?.buyer_reveals, ...seatPillar?.buyer_reveals, ...drill?.buyer_reveals, ...seatDrill?.buyer_reveals }, rivalLine),
    talk_tracks: { ...deal.talk_tracks, ...seat?.talk_tracks, ...pillar?.talk_tracks, ...seatPillar?.talk_tracks, ...drill?.talk_tracks, ...seatDrill?.talk_tracks }
  };
}

/**
 * On a company path the buyer opens the Competition beat by naming the rival tagged "In this deal" (QA round 2, A-206),
 * so the Competition tab and the room never disagree about who the deal is against.
 */
function withRival<T extends { competition?: { setup: string } }>(reveals: T, rivalLine?: string): T {
  if (!rivalLine || !reveals.competition || reveals.competition.setup.startsWith(rivalLine)) return reveals;
  return { ...reveals, competition: { ...reveals.competition, setup: `${rivalLine} ${reveals.competition.setup}` } };
}
