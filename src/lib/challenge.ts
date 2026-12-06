import type { Curriculum } from './curriculum/load';
import { ALL_VERTICAL_IDS, CLUSTER_IDS, TIERS, type ClusterId, type Tier, type VerticalId } from './curriculum/schema';
import { allPaths } from './paths';

/** A challenge link names a playable path and a pillar; anything else is ignored. */
export interface Challenge {
  clusterId: ClusterId;
  verticalId: VerticalId;
  seatId?: string;
  tier: Tier;
  /** The sender's first-time passes on that pillar, out of 3. Spoiler-free: no moves, no answers. */
  firstTime?: number;
  /** 'brief' opens the case's Brief (account, deal value, play, evidence) before the meeting: a hiring manager needs
   * the context first (Benney, 2026-12-06). Left out, the link opens drill 1 as before. */
  open?: 'brief';
}

export function challengeHref(challenge: Challenge): string {
  const query = new URLSearchParams({ c: challenge.clusterId, v: challenge.verticalId, t: String(challenge.tier), ...(challenge.seatId ? { s: challenge.seatId } : {}), ...(challenge.firstTime !== undefined ? { f: String(challenge.firstTime) } : {}), ...(challenge.open ? { to: challenge.open } : {}) });
  return `/challenge/?${query.toString()}`;
}

export function readChallenge(curriculum: Curriculum, search: string): Challenge | null {
  const query = new URLSearchParams(search);
  const clusterId = query.get('c') as ClusterId | null;
  const verticalId = query.get('v') as VerticalId | null;
  const seatId = query.get('s') ?? undefined;
  const tier = Number(query.get('t')) as Tier;
  if (!clusterId || !CLUSTER_IDS.includes(clusterId) || !verticalId || !(ALL_VERTICAL_IDS as readonly string[]).includes(verticalId) || !TIERS.includes(tier)) return null;
  // Only a path the app really plays: an edited link never opens a hidden or made-up deal.
  if (!allPaths(curriculum).some((path) => path.clusterId === clusterId && path.verticalId === verticalId && path.seatId === seatId)) return null;
  // No score on the link means none was sent: Number(null) would read as 0 of 3.
  const firstTime = query.get('f') === null ? NaN : Number(query.get('f'));
  return { clusterId, verticalId, ...(seatId ? { seatId } : {}), tier, ...(Number.isInteger(firstTime) && firstTime >= 0 && firstTime <= 3 ? { firstTime } : {}), ...(query.get('to') === 'brief' ? { open: 'brief' as const } : {}) };
}

