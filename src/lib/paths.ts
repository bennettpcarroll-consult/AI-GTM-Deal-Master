import type { Curriculum } from './curriculum/load';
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
  return [...base, ...seats];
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
