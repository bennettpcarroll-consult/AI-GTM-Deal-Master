import { DRILL_IDS } from './constants';
import type { SessionRecord, Trajectory } from './store';

/**
 * A deal you can lose (rigor audit 2026-12-21, wave 5). A meeting ends one of three ways: won, soft (the buyer stayed,
 * but proof is still open, so the deal moves on thinner) or lost (they walked out). Those results carry between meetings
 * as momentum. Spend it and, from meeting 6 on, the champion warns you once; the next meeting then saves the deal or
 * ends it. A soft one drifts to No decision, a lost one is Closed lost. Nothing ends before meeting 7.
 */
export type MeetingOutcome = 'won' | 'soft' | 'lost';
export type EndingKind = 'no_decision' | 'closed_lost';

export interface Ending {
  kind: EndingKind;
  /** The deal meeting it ended in, 7 to 12, and the session that ended it. */
  meeting: number;
  sessionId: string;
}

export interface DealLife {
  momentum: number;
  /** The champion has said it plainly: the next meeting decides. */
  warned: boolean;
  ending: Ending | null;
}

/** Room for a slow start: two soft meetings and a loss, or four soft ones, before anyone worries. */
export const MOMENTUM = { start: 3, max: 4, recovered: 2, warnAt: 1, won: 1, soft: -1, lost: -2 } as const;
/** What a champion who was left alone between meetings can no longer cover for. */
const COVER = 1;
/** The champion can warn once this meeting is over, so no deal ends before the next one. */
export const WARN_FROM = 6;

type Played = Pick<SessionRecord, 'id' | 'tier' | 'mode' | 'drillId' | 'passed' | 'walkedOut' | 'autoFailIds' | 'live'>;

export function outcomeOf(session: Pick<SessionRecord, 'passed' | 'walkedOut' | 'autoFailIds'>): MeetingOutcome {
  if (session.passed) return 'won';
  return session.walkedOut || session.autoFailIds.length > 0 ? 'lost' : 'soft';
}

/** The meeting's number on the deal, 1 to 12. */
export function sessionMeeting(session: Pick<SessionRecord, 'tier' | 'drillId'>): number {
  return (session.tier - 1) * 3 + Math.max(DRILL_IDS.indexOf(session.drillId as (typeof DRILL_IDS)[number]), 0) + 1;
}

/**
 * The meetings that count on the deal: every live run up to the one that won it. Playing a won meeting again is
 * practice, and a session saved before deals could be lost never counts against anyone.
 */
export function countedMeetings<T extends Played>(sessions: readonly T[]): T[] {
  const won = new Set<number>();
  return sessions.filter((session) => {
    if (session.mode !== 'drill') return false;
    const n = sessionMeeting(session);
    const practice = won.has(n);
    if (session.passed) won.add(n);
    return Boolean(session.live) && !practice;
  });
}

export function dealLife(sessions: readonly Played[], between: Trajectory['between'] = []): DealLife {
  // A champion left alone before a meeting has less cover going into it.
  const alone = new Set<number>(between.filter((made) => made.picked !== 'champion').map((made) => made.meeting));
  const life: DealLife = { momentum: MOMENTUM.start, warned: false, ending: null };
  for (const session of countedMeetings(sessions)) {
    const outcome = outcomeOf(session);
    const n = sessionMeeting(session);
    if (alone.delete(n)) life.momentum = Math.max(0, life.momentum - COVER);
    if (life.warned && outcome === 'won') {
      life.momentum = MOMENTUM.recovered;
      life.warned = false;
      continue;
    }
    if (life.warned && n > WARN_FROM) {
      life.ending = { kind: outcome === 'lost' ? 'closed_lost' : 'no_decision', meeting: n, sessionId: session.id };
      return life;
    }
    life.momentum = Math.max(0, Math.min(MOMENTUM.max, life.momentum + MOMENTUM[outcome]));
    life.warned = life.warned || (n >= WARN_FROM && life.momentum <= MOMENTUM.warnAt);
  }
  return life;
}

/** The ending this deal has once these sessions are on the books. A deal that closed, or ended, stays as it was. */
export function endingOf(trajectory: Pick<Trajectory, 'ending' | 'finalReview' | 'sessions' | 'between'>): Ending | null {
  if (trajectory.ending) return trajectory.ending;
  return trajectory.finalReview?.passed ? null : dealLife(trajectory.sessions, trajectory.between).ending;
}

/** True when the champion's warning stands: the deal is open and the next meeting decides it. */
export function dealWarned(trajectory: Pick<Trajectory, 'ending' | 'finalReview' | 'sessions' | 'between'>): boolean {
  return !trajectory.ending && !trajectory.finalReview?.passed && dealLife(trajectory.sessions, trajectory.between).warned;
}
