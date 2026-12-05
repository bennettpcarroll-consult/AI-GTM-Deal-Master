import { scenarioFor, type Curriculum } from './curriculum/load';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS, type ClusterId, type Tier, type VerticalId } from './curriculum/schema';

/**
 * Every playable path: the 30 layer x industry paths, plus each company's own version of a path once its
 * seat deal is written (Benney, 2026-11-30). Gates and audits iterate this one list, so a company path is
 * held to every rule the original paths are.
 */
export interface PathKey {
  clusterId: ClusterId;
  verticalId: VerticalId;
  seatId?: string;
  where: string;
}

export function allPaths(curriculum: Curriculum): PathKey[] {
  const base: PathKey[] = CLUSTER_IDS.flatMap((clusterId) => VERTICAL_IDS.map((verticalId) => ({ clusterId, verticalId, where: `${clusterId} x ${verticalId}` })));
  const seats: PathKey[] = Object.values(curriculum.seatDeals).map((seat) => ({
    clusterId: seat.cluster_id,
    verticalId: seat.vertical_id,
    seatId: seat.seat_id,
    where: `${seat.cluster_id} x ${seat.vertical_id} as ${seat.seat_id}`
  }));
  // A company's own authored arc is a path of its own too (Mistral ANZ, 2026-12-05).
  const arcs: PathKey[] = Object.values(curriculum.arcs)
    .filter((arc) => arc.seat && !Object.prototype.hasOwnProperty.call(curriculum.seatDeals, arc.id))
    .map((arc) => ({ clusterId: arc.cluster, verticalId: arc.vertical, seatId: arc.seat, where: `${arc.cluster} x ${arc.vertical} as ${arc.seat}` }));
  seats.push(...arcs);
  // Each company that plays a play scenario (the account its company really sells to) is a path of its own too.
  const written = new Set(seats.map((path) => `${path.clusterId}__${path.verticalId}__${path.seatId}`));
  const plays: PathKey[] = Object.values(curriculum.scenarios).flatMap((scenario) => {
    if (scenario.id === `${scenario.cluster_id}__${scenario.vertical_id}`) return [];
    return Object.entries(curriculum.plays.seats)
      .filter(([seatId, spec]) => spec.industries?.[scenario.vertical_id] !== 'none' && !written.has(`${scenario.cluster_id}__${scenario.vertical_id}__${seatId}`))
      .filter(([seatId]) => scenarioFor(curriculum, scenario.cluster_id, scenario.vertical_id, seatId).id === scenario.id)
      .map(([seatId]) => ({ clusterId: scenario.cluster_id, verticalId: scenario.vertical_id, seatId, where: `${scenario.cluster_id} x ${scenario.vertical_id} as ${seatId}` }));
  });
  return [...base, ...seats, ...plays];
}

/** Only the company paths. */
export function seatPaths(curriculum: Curriculum): PathKey[] {
  return allPaths(curriculum).filter((path) => path.seatId);
}

export interface SessionKey extends PathKey {
  tier: Tier;
  drillIndex: number;
}

/** Every drill session on every path, 12 per path. */
export function allSessions(curriculum: Curriculum, paths: PathKey[] = allPaths(curriculum)): SessionKey[] {
  return paths.flatMap((path) =>
    TIERS.flatMap((tier) => [0, 1, 2].map((drillIndex) => ({ ...path, tier, drillIndex, where: `${path.where}, tier ${tier} drill ${drillIndex + 1}` })))
  );
}
