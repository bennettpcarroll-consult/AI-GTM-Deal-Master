/**
 * The people who are not speaking still listen (UX teardown R2, T9 / AG-L-06). After each move, up to two silent seats
 * whose job the move touched react in one quiet line on their seat. Display only: scoring, posture and the record are
 * untouched. Deterministic, so a replay of the same move shows the same reaction. The cue words live in `room.json`.
 */
import type { MoveKind, Pick } from './deal-room';
import type { SignalId } from './curriculum/schema';
import { seatMatchesSpeaker, type CastSeat } from './role-archetypes';

export type ListenerDomain = 'risk' | 'money' | 'tech' | 'business';

export interface ListenerCue {
  key: string;
  cue: string;
  tone: 'up' | 'down';
}

const ROLE_DOMAINS: Array<[RegExp, ListenerDomain]> = [
  [/risk|security|ciso|counsel|legal|litigation|compliance|privacy|data protection|trust|governance|accreditation|irb|claims counsel/i, 'risk'],
  [/\bcfo\b|financ(?!ial crime)|procurement|vendor management|finops|cloud cost|cloud economics|actuary|commercial/i, 'money'],
  [/\bcio\b|\bcto\b|technolog|platform|engineer|architect|data|cloud|informatics|ai product|applied ai|ai engineering|search|digital|information|marketing technology/i, 'tech']
];

/** The job a role guards: risk, money, tech, or the business that owns the outcome. */
export function roleDomain(role: string): ListenerDomain {
  for (const [pattern, domain] of ROLE_DOMAINS) if (pattern.test(role)) return domain;
  return 'business';
}

/** The job each signal is about. */
export const SIGNAL_DOMAINS: Partial<Record<SignalId, ListenerDomain>> = {
  metrics: 'money',
  economic_buyer: 'money',
  paper_process: 'risk',
  decision_process: 'risk',
  decision_criteria: 'tech',
  competition: 'tech',
  identify_pain: 'business',
  champion: 'business'
};

const FAILURE_DOMAINS: Record<string, ListenerDomain> = {
  discount_before_value: 'money',
  rate_card: 'money',
  max_commit: 'money',
  negotiate_against_self: 'money',
  vanity_metric: 'money',
  benchmark: 'money',
  generic_value: 'money',
  fear_without_numbers: 'money',
  commit_without_forecast: 'money',
  dodge_governance: 'risk',
  work_around_veto: 'risk',
  over_promise: 'risk',
  unbounded_pilot: 'risk',
  go_around: 'risk',
  sequential_paper: 'risk',
  assumed_authority: 'risk',
  feature_dump: 'tech',
  vendor_template: 'tech',
  early_pitch: 'tech',
  trash_competitor: 'tech'
};

/** The job a move touched: its failure mode on a miss, else its signal. Null when the move is about the meeting itself. */
export function moveDomain(pick: Pick): ListenerDomain | null {
  if (pick.kind !== 'elite' && pick.failure && FAILURE_DOMAINS[pick.failure]) return FAILURE_DOMAINS[pick.failure]!;
  return pick.signal ? (SIGNAL_DOMAINS[pick.signal] ?? null) : null;
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Up to `max` silent seats react to a move: seats whose job the move touched, never the person who spoke. A trap moves
 * everyone with that job; a strong or weak move moves at most one person per job. None when the move touched no job.
 */
export function listenerCues(
  cues: Record<ListenerDomain, { up: [string, string]; down: [string, string] }>,
  seats: CastSeat[],
  speakerRole: string | undefined,
  pick: Pick,
  max = 2
): ListenerCue[] {
  const domain = moveDomain(pick);
  if (!domain) return [];
  const tone: 'up' | 'down' = pick.kind === 'elite' ? 'up' : 'down';
  const listeners = seats.filter((seat) => !seatMatchesSpeaker(seat, speakerRole) && roleDomain(`${seat.role} ${seat.key}`) === domain);
  const picked = listeners.slice(0, kindReach(pick.kind, max));
  return picked.map((seat) => {
    const options = cues[domain][tone];
    return { key: seat.key, cue: options[hash(`${pick.beatId}|${seat.key}`) % options.length]!, tone };
  });
}

function kindReach(kind: MoveKind, max: number): number {
  return kind === 'trap' ? max : 1;
}
