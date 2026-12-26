import { arcFor, scenarioFor, type Curriculum } from './curriculum/load';
import { redlineWeeks } from './between';
import { countedMeetings, outcomeOf, sessionMeeting } from './deal-life';
import { datedSteps } from './forecast';
import type { SignalId } from './curriculum/ids';
import type { Trajectory } from './store';

/**
 * The deal's calendar (rigor audit 2026-12-21, wave 5). Weeks pass because meetings are held, never because a clock
 * runs: a meeting takes a week, a soft or lost one takes two, and a second bad one in a row makes the champion push the
 * next meeting back again. Weeks lost that way hold up the approvals and legal too. The approval path starts the week the buyer states it and takes as long as they said. Legal
 * runs beside it once the paper process is known, and after it until then, so asking early brings the signature forward.
 */
export const WEEKS = { won: 1, soft: 2, lost: 2, postponed: 1 } as const;
const MEETINGS = 12;
/** The quarter closes this many weeks after a deal with no wasted meeting would sign. */
const SLACK = 1;

export interface DealCalendar {
  /** The week the deal is in: the next meeting's, or the one it closed in. */
  week: number;
  /** The week the quarter closes. */
  close: number;
  /** The week the signature lands, or null until the buyer has stated the approval path. */
  signature: number | null;
  /** The paper process is known, so legal runs beside the approvals. */
  legalStarted: boolean;
  /** Weeks past the quarter, 0 when it lands in time. */
  late: number;
  state: 'open' | 'won' | 'ended';
}

/** The lead times this deal's buyers state: an authored arc's own where its people quote different ones. */
export function leadTimes(curriculum: Curriculum, trajectory: Pick<Trajectory, 'clusterId' | 'verticalId' | 'seatId'>) {
  const deal = [curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId] as const;
  return arcFor(...deal)?.account.calendar ?? scenarioFor(...deal).deal.calendar;
}

/** True when the last two meetings that count were both short of a win: the champion moves the next one back. */
export function dealPostponed(trajectory: Pick<Trajectory, 'sessions'>): boolean {
  const last = countedMeetings(trajectory.sessions).slice(-2);
  return last.length === 2 && last.every((session) => outcomeOf(session) !== 'won');
}

export function dealCalendar(curriculum: Curriculum, trajectory: Trajectory): DealCalendar {
  const lead = leadTimes(curriculum, trajectory);
  const counted = new Set(countedMeetings(trajectory.sessions));
  /** For each signal: the week the buyer first stated it, less the weeks already lost, so later losses push it out. */
  const stated = new Map<SignalId, number>();
  const held = new Set<number>();
  let elapsed = 0;
  let lost = 0;
  let missed = false;
  for (const session of trajectory.sessions) {
    if (session.mode !== 'drill') continue;
    const n = sessionMeeting(session);
    // A meeting saved before deals had a calendar took its one week, however many times it was played.
    if (!counted.has(session) && (session.live || held.has(n))) continue;
    const outcome = counted.has(session) ? outcomeOf(session) : 'won';
    const week = elapsed + 1;
    for (const binding of Object.values(session.bindings)) {
      if (binding?.bars === 4 && !stated.has(binding.signal)) stated.set(binding.signal, week - lost);
    }
    const took = WEEKS[outcome] + (missed && outcome !== 'won' ? WEEKS.postponed : 0);
    elapsed += took;
    lost += took - WEEKS.won;
    missed = outcome !== 'won';
    if (outcome !== 'lost') held.add(n);
  }

  const close = Math.max(MEETINGS, 2 + lead.decision_weeks, 3 + lead.paper_weeks) + SLACK;
  const approvals = stated.get('decision_process');
  const legal = stated.get('paper_process');
  const approved = approvals === undefined ? null : approvals + lost + lead.decision_weeks;
  // Every late meeting that ends without a dated step leaves the signature waiting another week.
  const undated = datedSteps(trajectory)?.missed ?? 0;
  // A plan with a step placed too late keeps costing what it cost the day it was agreed.
  const slip = trajectory.sessions.find((session) => session.plan)?.plan?.slip ?? 0;
  const signature = approved === null ? null : Math.max(elapsed + MEETINGS - held.size, approved, (legal === undefined ? approved : legal + lost) + lead.paper_weeks) + undated + slip + redlineWeeks(trajectory);
  const state = trajectory.ending ? 'ended' : trajectory.finalReview?.passed ? 'won' : 'open';
  return {
    week: state === 'ended' ? Math.max(elapsed, 1) : state === 'won' ? (signature ?? elapsed) : elapsed + 1,
    close,
    signature,
    legalStarted: legal !== undefined,
    late: Math.max(0, (signature ?? 0) - close),
    state
  };
}

/** The weeks one meeting cost the deal past the one it takes: the calendar with it beside the calendar without it. */
export function weeksLost(curriculum: Curriculum, trajectory: Trajectory, sessionId: string): number {
  const before = { ...trajectory, sessions: trajectory.sessions.filter((session) => session.id !== sessionId) };
  return Math.max(0, dealCalendar(curriculum, trajectory).week - dealCalendar(curriculum, before).week - WEEKS.won);
}

/** The weeks past the quarter, in words. */
export function calendarFacts(calendar: Pick<DealCalendar, 'late'>): { late: string } {
  return { late: calendar.late === 1 ? '1\u00a0week' : `${calendar.late}\u00a0weeks` };
}

/** "Week 7 of 13 · signature lands week 12": the calendar in one line. */
export function calendarLine(calendar: DealCalendar, words: Curriculum['room']['calendar']): string {
  const { week, close, signature, late, legalStarted, state } = calendar;
  const fill = (template: string) =>
    template.replace(/\{(\w+)\}/g, (_, key: string) => String(({ week, close, sign: signature ?? week, ...calendarFacts(calendar) } as Record<string, string | number>)[key] ?? ''));
  if (state === 'won') return fill(late ? words.signed_late : words.signed);
  const now = fill(week > close ? words.week_past : words.week);
  if (state === 'ended') return now;
  const next = signature === null ? words.unknown : !legalStarted ? words.serial : late ? words.late : words.lands;
  return `${now} · ${fill(next)}`;
}
