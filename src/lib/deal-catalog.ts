import { caseTracks, casesFor } from './cases';
import { playerById, seatsFor, seatVerticals, type Competition } from './competition';
import { dealAccount, type Curriculum } from './curriculum/load';
import { CLUSTER_IDS, type ClusterId, type VerticalId } from './curriculum/ids';

const LAYER_BASE_K: Record<ClusterId, number> = {
  compute_infra: 850,
  foundation_models: 620,
  data_context: 480,
  agentic_harness: 390,
  vertical_agents: 320
};

const VERTICAL_MULTIPLIER: Partial<Record<VerticalId, number>> = {
  banking_fsi: 1.35,
  insurance: 1.15,
  defence: 1.4,
  government: 1.25,
  telco: 1.2,
  healthcare: 1.1,
  grocery: 1.1,
  retail: 1.0,
  liquor: 0.95,
  law_firms: 0.9,
  consumer_brands: 0.95,
  software_tech: 1.05
};

function formatMoneyK(k: number): string {
  if (k >= 1000) return `A$${(Math.round(k / 100) / 10).toFixed(1).replace(/\.0$/, '')}M`;
  return `A$${Math.round(k)}k`;
}

function authoredRunRateK(amount: string | undefined): number | null {
  const match = amount?.match(/A\$\s*([\d.]+)\s*([Mk])/i);
  if (!match) return null;
  const value = Number(match[1]);
  return match[2]!.toLowerCase() === 'm' ? value * 1000 : value;
}

export interface CatalogDeal {
  key: string;
  clusterId: ClusterId;
  clusterName: string;
  stackOrder: number;
  seatId: string;
  seatName: string;
  seatTagline: string;
  verticalId: VerticalId;
  verticalName: string;
  rivalId: string | null;
  rivalName: string | null;
  accountName: string;
  vetoRole: string;
  yearOneK: number;
  yearOneLabel: string;
  tailored: boolean;
  caseTag: string | null;
}

/**
 * Canonical enumeration of every playable company × industry deal across all 5 AI stack layers,
 * combining standard seat verticals with live bespoke case tracks (Wave 3: Multi-Attribute Deal Arena).
 */
export function buildDealCatalog(curriculum: Curriculum, competition: Competition): CatalogDeal[] {
  const deals: CatalogDeal[] = [];
  const seen = new Set<string>();

  for (const clusterId of CLUSTER_IDS) {
    const cluster = curriculum.clusters[clusterId];
    const seats = seatsFor(competition, clusterId);
    for (const seat of seats) {
      const verticals = new Set<VerticalId>(seatVerticals(seat));
      for (const { cases } of caseTracks(seat.id)) {
        for (const item of cases) {
          if (item.status === 'live' && item.vertical) verticals.add(item.vertical);
        }
      }

      for (const verticalId of verticals) {
        const key = `${clusterId}__${verticalId}__${seat.id}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const vertical = curriculum.verticals[verticalId];
        if (!vertical) continue;

        const liveCases = casesFor(seat.id, verticalId).filter((c) => c.status === 'live');
        const tailored = liveCases.length > 0;
        const caseTag = liveCases[0]?.tag ?? null;
        const rivalId =
          liveCases[0]?.rival ??
          curriculum.seatDeals[key]?.rival ??
          seat.rival ??
          null;
        const rivalName = rivalId ? (playerById(competition, clusterId, rivalId)?.name ?? null) : null;
        const account = dealAccount(curriculum, clusterId, verticalId, seat.id);
        // An authored deal commits its own share, never the one of the scenario underneath it.
        const share = account.signing?.year_one_share_pct ?? account.scenario.consumption_profile.year_one_share_pct;
        const authored = authoredRunRateK(account.value?.amount);
        const runRateK = authored ?? Math.round(((LAYER_BASE_K[clusterId] ?? 400) * (VERTICAL_MULTIPLIER[verticalId] ?? 1)) / 10) * 10;
        const yearOneK = Math.round((runRateK * share) / 100);

        deals.push({
          key,
          clusterId,
          clusterName: cluster.display_name,
          stackOrder: cluster.stack_order,
          seatId: seat.id,
          seatName: seat.name,
          seatTagline: seat.tagline ?? '',
          verticalId,
          verticalName: vertical.short_name,
          rivalId,
          rivalName,
          accountName: account.name ?? vertical.short_name,
          vetoRole: account.veto.role,
          yearOneK,
          yearOneLabel: formatMoneyK(yearOneK),
          tailored,
          caseTag
        });
      }
    }
  }

  return deals.sort((a, b) => {
    if (a.tailored !== b.tailored) return a.tailored ? -1 : 1;
    if (a.stackOrder !== b.stackOrder) return a.stackOrder - b.stackOrder;
    if (a.seatName !== b.seatName) return a.seatName.localeCompare(b.seatName);
    return a.verticalName.localeCompare(b.verticalName);
  });
}

/**
 * Serendipity launcher ("Challenge me"): picks an unplayed high-stakes deal, prioritizing bespoke
 * tailored cases first, then any unplayed deal across the full catalog.
 */
export function pickChallengeDeal(
  catalog: readonly CatalogDeal[],
  playedKeys: ReadonlySet<string>,
  random: () => number = Math.random
): CatalogDeal | null {
  if (catalog.length === 0) return null;
  const unplayedTailored = catalog.filter((d) => d.tailored && !playedKeys.has(d.key));
  const pool =
    unplayedTailored.length > 0
      ? unplayedTailored
      : catalog.filter((d) => !playedKeys.has(d.key));
  const candidates = pool.length > 0 ? pool : catalog;
  const idx = Math.min(candidates.length - 1, Math.floor(random() * candidates.length));
  return candidates[idx] ?? candidates[0] ?? null;
}
