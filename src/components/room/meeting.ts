import type { PriceAnswer, PriceMove } from '@/lib/meeting-result';
import type { PushbackBeat } from '@/lib/anti-quiz';
import type { SignalId } from '@/lib/curriculum/schema';
import type { Outcome, Pick, RoomState } from '@/lib/deal-room';
import type { Forecast } from '@/lib/forecast';
import type { MutualPlan } from '@/lib/mutual-plan';
import type { GradeResult } from '@/lib/grader';
import type { Turn } from '@/lib/simulator';
import type { SessionMiss, SessionRecord } from '@/lib/store';

/** What the table is reacting to: your move, the replies, and what they changed. */
export interface Reaction {
  learnerTurn: Turn | null;
  replyTurns: Turn[];
  outcome: Outcome;
  prevRoom: RoomState;
  upgraded: { signal: SignalId; level: 'opened' | 'verified' } | null;
  postureUp: string | null;
  pushback?: PushbackBeat | null;
}

export interface DebriefState {
  grade: GradeResult;
  record: SessionRecord;
  room: RoomState;
  before: Forecast;
  after: Forecast;
  firstPass: boolean;
}

/** One meeting, from the huddle to the debrief. Everything a move can change is here; what only the screen needs is not. */
export interface MeetingState {
  phase: 'huddle' | 'room' | 'debrief';
  room: RoomState;
  reaction: Reaction | null;
  /** "Catch the line": the beat whose risky sentence was already tapped. Not scored, so it never changes a grade. */
  caughtBeat: string | null;
  /** The buyer's price squeeze: asked once, answered once, and the answer stays on the meeting's record. */
  priceAsked: boolean;
  priceAnswer: PriceAnswer | null;
  price: PriceMove | null;
  /** The plan to go-live: asked for as meeting 7 closes, before the debrief. */
  planning: boolean;
  plan: MutualPlan | null;
  debrief: DebriefState | null;
}

export type MeetingAction =
  | { type: 'resume'; room: RoomState; price: PriceMove | null; plan?: MutualPlan | null }
  | { type: 'enter' }
  | { type: 'caught'; beatId: string }
  | { type: 'play'; room: RoomState; reaction: Reaction }
  | { type: 'price'; move: PriceMove }
  | { type: 'plan'; plan: MutualPlan | null }
  | { type: 'continue' }
  | { type: 'finish'; debrief: DebriefState };

export function openMeeting(room: RoomState, priceAsked: boolean): MeetingState {
  return { phase: 'huddle', room, reaction: null, caughtBeat: null, priceAsked, priceAnswer: null, price: null, planning: false, plan: null, debrief: null };
}

export function meetingReducer(state: MeetingState, action: MeetingAction): MeetingState {
  switch (action.type) {
    case 'resume':
      return { ...state, phase: 'room', room: action.room, price: action.price ?? state.price, plan: action.plan ?? null, planning: Boolean(action.plan), priceAsked: state.priceAsked || action.price !== null };
    case 'enter':
      return { ...state, phase: 'room' };
    case 'caught':
      return { ...state, caughtBeat: action.beatId };
    case 'play':
      return { ...state, room: action.room, reaction: action.reaction, priceAnswer: null, priceAsked: state.priceAsked || Boolean(action.reaction.pushback) };
    case 'price':
      return { ...state, price: action.move, priceAnswer: action.move.answer };
    case 'plan':
      return { ...state, planning: true, plan: action.plan };
    case 'continue':
      return { ...state, reaction: null, priceAnswer: null };
    case 'finish':
      return { ...state, phase: 'debrief', debrief: action.debrief };
  }
}

/**
 * The missed beats of a session, once each, with the failure mode of the last wrong pick. An authored beat is found again
 * by its id; a generated one carries its line and options, under an id unique to this meeting (QA round 5, LU-19: misses
 * on generated paths never came back). So does a silent person's question in an authored room: no beat of the arc holds it.
 */
export function sessionMisses(picks: Pick[], meeting: string, authored: boolean): SessionMiss[] {
  const misses = new Map<string, SessionMiss>();
  for (const pick of picks) {
    if (pick.kind === 'elite' || !pick.skillId) continue;
    const scope = authored && pick.beatKind !== 'objection' ? null : meeting;
    const answer = pick.options?.indexOf(pick.elite) ?? -1;
    const replay = scope && pick.options && answer >= 0 ? { line: pick.prompt, ...(pick.speaker ? { speaker: pick.speaker } : {}), options: pick.options, answer } : undefined;
    if (scope && !replay) continue;
    const beatId = scope ? `${scope}:${pick.beatId}` : pick.beatId;
    misses.set(beatId, { beatId, skillId: pick.skillId, ...(pick.failure ? { failure: pick.failure } : {}), ...(replay ? { replay } : {}) });
  }
  return [...misses.values()];
}
