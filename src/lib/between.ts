import { sessionMeeting } from './deal-life';
import type { Trajectory } from './store';

/**
 * Between meetings (rigor audit 2026-12-21, wave 7). Before meetings 5 and 9 three things land at once and there is time
 * for one. The one you answer is handled. The other two each cost something the deal already keeps count of: the
 * champion's cover (deal-life.ts), a week of legal (deal-calendar.ts), or a buyer who opens the next meeting guarded.
 * What was left at meeting 5 comes back worse at meeting 9.
 */
export const EVENTS = ['champion', 'legal', 'rival'] as const;
export type EventKind = (typeof EVENTS)[number];
export const EVENT_MEETINGS = [5, 9] as const;
export type EventMeeting = (typeof EVENT_MEETINGS)[number];

export interface BetweenMeetings {
  /** The meeting it happened before. */
  meeting: EventMeeting;
  picked: EventKind;
  /** Who opens that meeting guarded, because their event went unanswered. */
  cold: string[];
}

/** The three events owed before this meeting: once, on a deal whose meetings count, before the meeting is first played. */
export function eventsDue(trajectory: Pick<Trajectory, 'sessions' | 'between' | 'ending' | 'finalReview'>, meeting: number): EventMeeting | null {
  const due = EVENT_MEETINGS.find((candidate) => candidate === meeting);
  if (!due || trajectory.ending || trajectory.finalReview?.passed || trajectory.between?.some((made) => made.meeting === due)) return null;
  const drills = trajectory.sessions.filter((session) => session.mode === 'drill');
  const before = drills.some((session) => session.live && sessionMeeting(session) === due - 1);
  return before && !drills.some((session) => sessionMeeting(session) >= due) ? due : null;
}

/** Who each event is about: the champion, who holds legal, and the person a rival can reach before the next meeting. */
export interface EventPeople {
  champion: string | null;
  legal: string | null;
  target: string | null;
}

/** The rival calls someone you are about to meet, and never the champion: that is the other event. */
export function eventPeople(champion: string | null, legal: string | null, signer: string | null, inRoom: readonly string[]): EventPeople {
  const others = inRoom.filter((role) => role !== champion);
  const target = (signer && others.includes(signer) ? signer : (others.find((role) => role !== legal) ?? others[0])) ?? null;
  return { champion, legal: legal === champion || legal === target ? null : legal, target };
}

/** Answers one event and puts the price of the other two on the record. */
export function answerEvent(meeting: EventMeeting, picked: EventKind, people: EventPeople, inRoom: readonly string[]): BetweenMeetings {
  const guarded = [picked === 'champion' ? null : people.champion, picked === 'rival' ? null : people.target];
  return { meeting, picked, cold: guarded.filter((role): role is string => role !== null && inRoom.includes(role)) };
}

/** Weeks the redline cost while nobody answered it. */
export function redlineWeeks(trajectory: Pick<Trajectory, 'between'>): number {
  return (trajectory.between ?? []).filter((made) => made.picked !== 'legal').length;
}

/** How the note reads: the first time, after it was handled last time, or after it was left. */
export function eventTone(trajectory: Pick<Trajectory, 'between'>, meeting: EventMeeting, kind: EventKind): 'first' | 'handled' | 'left' {
  const earlier = trajectory.between?.find((made) => made.meeting < meeting);
  return !earlier ? 'first' : earlier.picked === kind ? 'handled' : 'left';
}
