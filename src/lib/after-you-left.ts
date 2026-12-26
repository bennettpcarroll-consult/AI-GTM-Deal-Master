import type { Curriculum } from './curriculum/load';
import type { SignalId } from './curriculum/ids';
import { DEAL_MEETINGS } from './constants';
import { dealBoard, fillBoard } from './deal-board';
import { calendarFacts, dealCalendar, leadTimes } from './deal-calendar';
import { meetingTargets } from './deal-room';
import { forecastFor } from './forecast';
import type { Trajectory } from './store';

export type Heard = 'proven' | 'partial' | 'missing';

export function heardAs(bars: number | undefined): Heard {
  return bars === 4 ? 'proven' : (bars ?? 1) > 1 ? 'partial' : 'missing';
}

type Deal = Pick<Trajectory, 'clusterId' | 'verticalId' | 'seatId'>;
const drawn = new Map<string, SignalId[][]>();

/** What each of the deal's twelve meetings comes for, worked out once a deal. */
function targetsOf(curriculum: Curriculum, deal: Deal): SignalId[][] {
  const key = `${deal.clusterId}__${deal.verticalId}__${deal.seatId ?? ''}`;
  let found = drawn.get(key);
  if (!found) drawn.set(key, (found = Array.from({ length: DEAL_MEETINGS }, (_, index) => meetingTargets(curriculum, deal, index + 1))));
  return found;
}

/**
 * Which signal a clean meeting leaves them talking about, for every meeting up to this one: the one said least so far,
 * and between equals the one with the fewest meetings left to come up in. That order gets twelve wins through sixteen
 * lines without saying one twice.
 */
function said(curriculum: Curriculum, deal: Deal, meeting: number) {
  const targets = targetsOf(curriculum, deal);
  const used = new Map<SignalId, number>();
  const times = (signal: SignalId) => used.get(signal) ?? 0;
  const pick = (n: number) => {
    const later = (signal: SignalId) => targets.slice(n).filter((list) => list.includes(signal)).length;
    return [...targets[n - 1]!].sort((a, b) => times(a) - times(b) || later(a) - later(b))[0]!;
  };
  for (let n = 1; n < meeting; n += 1) used.set(pick(n), times(pick(n)) + 1);
  return { signal: pick(meeting), times };
}

/**
 * What the committee says once you are out of the room (deal craft, 2026-12-26). One line, about what this meeting did
 * or did not prove: a gap comes before a win, because a gap is what they talk about. Nothing here is new evidence.
 */
export function afterYouLeft(
  curriculum: Curriculum,
  deal: Deal,
  meeting: number,
  heard: (signal: SignalId) => Heard
): { signal: SignalId; state: Heard; line: string } {
  const { signal: clean, times } = said(curriculum, deal, meeting);
  const open = targetsOf(curriculum, deal)[meeting - 1]!.filter((signal) => heard(signal) !== 'proven');
  const signal = open.find((candidate) => heard(candidate) === 'missing') ?? open[0] ?? clean;
  const state = heard(signal);
  return { signal, state, line: curriculum.room.after.lines[signal]![state][times(signal) % 2]! };
}

/** What your own Legal has to say before this meeting: nothing, unless the contract is what it is about or what holds it up. */
export function legalLine(curriculum: Curriculum, trajectory: Trajectory, meeting: number): string | null {
  const words = curriculum.room.legal;
  const targeted = (n: number) => targetsOf(curriculum, trajectory)[n - 1]!.includes('paper_process');
  const known = dealBoard(curriculum, trajectory).find((row) => row.signal === 'paper_process')?.state === 'proven';
  if (!known) return targeted(meeting) ? words.ask : forecastFor(curriculum, trajectory).needs.includes('paper_process') ? words.stuck : null;
  if (!targeted(meeting)) return null;
  const { signature, close } = dealCalendar(curriculum, trajectory);
  const weeks = calendarFacts({ late: leadTimes(curriculum, trajectory).paper_weeks }).late;
  // The second time it comes back there is a date to put on it.
  const again = Array.from({ length: meeting - 1 }, (_, index) => index + 1).filter(targeted).length > 1;
  return again && signature !== null ? fillBoard(words.date, { weeks, week: signature, close }) : fillBoard(words.retest, { weeks });
}
