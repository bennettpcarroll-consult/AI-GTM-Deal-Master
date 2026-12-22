import { loadCompetition, seatsFor, seatVerticals } from './competition';
import type { Curriculum } from './curriculum/load';
import { ALL_VERTICAL_IDS, CLUSTER_IDS, TIERS, type ClusterId, type Tier, type VerticalId } from './curriculum/ids';
import { allPaths } from './paths';

/** A challenge link names a playable path and a pillar; anything else is ignored. */
export interface Challenge {
  clusterId: ClusterId;
  verticalId: VerticalId;
  seatId?: string;
  tier: Tier;
  /** The sender's first-time passes on that pillar, out of 3. Spoiler-free: no moves, no answers. */
  firstTime?: number;
  /** Where a case link lands instead of drill 1 (Benney, 2026-12-06: a hiring manager needs the overall view first):
   * 'path' opens the deal's home (pillars, brief card, veto), 'brief' its Brief. Left out, the link opens drill 1. */
  open?: 'brief' | 'path';
}

const OPEN_TARGETS = ['brief', 'path'] as const;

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
  // Only a path the app really plays: an edited link never opens a hidden or made-up deal. A company that plays the
  // layer's own scenario (OpenAI in banking) has no path entry of its own, so its seat is checked as /path/ checks it.
  const written = allPaths(curriculum).some((path) => path.clusterId === clusterId && path.verticalId === verticalId && path.seatId === seatId);
  const sold = seatsFor(loadCompetition(), clusterId).some((seat) => seat.id === seatId && (seatVerticals(seat) as string[]).includes(verticalId));
  if (!written && !sold) return null;
  // No score on the link means none was sent: Number(null) would read as 0 of 3.
  const firstTime = query.get('f') === null ? NaN : Number(query.get('f'));
  return { clusterId, verticalId, ...(seatId ? { seatId } : {}), tier, ...(Number.isInteger(firstTime) && firstTime >= 0 && firstTime <= 3 ? { firstTime } : {}), ...(OPEN_TARGETS.includes(query.get('to') as never) ? { open: query.get('to') as 'brief' | 'path' } : {}) };
}

