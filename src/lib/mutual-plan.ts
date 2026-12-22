import type { Curriculum } from './curriculum/load';
import type { SignalId } from './curriculum/ids';
import { leadTimes } from './deal-calendar';
import { sessionMeeting } from './deal-life';
import type { Turn } from './simulator';
import type { SessionRecord, Trajectory } from './store';

/**
 * The mutual plan (rigor audit 2026-12-21, wave 7). Once a deal, as meeting 7 closes, the champion asks for one plan to
 * go-live. Every row is a step in the words of the person who owns it, and the seller works back from the end. The order
 * is the one the buyers described: the test and legal start now, side by side, the approvals follow the test, and the
 * signature follows both. A step put too late moves the signature by the weeks that step takes, and it stays moved.
 */
export const PLAN_STEPS = ['test', 'legal', 'approvals', 'signature'] as const;
export type PlanStep = (typeof PLAN_STEPS)[number];
/** The meeting that clears the paper and the approvals for production: the first one with every line the plan needs. */
export const PLAN_MEETING = 7;
/** Weeks the approvers lose when the test they decide on has not been run. */
const TEST_WEEKS = 2;

export interface MutualPlan {
  /** The steps in the order they were placed: last before go-live first. */
  order: PlanStep[];
  /** Weeks the signature moved. Zero when every step starts in time. */
  slip: number;
  /** The step that cost those weeks. */
  late?: PlanStep;
}

export interface PlanRow {
  step: PlanStep;
  /** Who said it and what they said, or null when no meeting pinned it down. */
  owner: string | null;
  quote: string | null;
}

const SIGNAL: Record<PlanStep, SignalId> = { test: 'champion', legal: 'paper_process', approvals: 'decision_process', signature: 'economic_buyer' };
/** Each step, and what cannot be finished until it is. */
const BEFORE: Record<PlanStep, readonly PlanStep[]> = { test: ['approvals', 'signature'], legal: ['approvals', 'signature'], approvals: ['signature'], signature: [] };

/** The plan is asked for once: in the first run of its meeting that the buyers stayed for. */
export function planDue(trajectory: Pick<Trajectory, 'sessions'>, meeting: number): boolean {
  return meeting === PLAN_MEETING && !planOf(trajectory);
}

export function planOf(trajectory: Pick<Trajectory, 'sessions'>): MutualPlan | null {
  return trajectory.sessions.find((session) => session.plan)?.plan ?? null;
}

/** The first time a buyer pinned a signal down in this deal: who said it, and what they said. */
export function firstWords(sessions: readonly SessionRecord[], signal: SignalId): Turn | undefined {
  return [...sessions]
    .filter((session) => session.mode === 'drill')
    .sort((a, b) => sessionMeeting(a) - sessionMeeting(b))
    .flatMap((session) => {
      const binding = session.bindings[signal];
      const turn = binding?.bars === 4 ? session.transcript.find((candidate) => candidate.id === binding.transcript_turn_id) : undefined;
      return turn ? [turn] : [];
    })[0];
}

/**
 * The four steps, each in the words its owner first pinned it down with, in an order that is this deal's own. The first
 * statement is the one the deal's calendar counts from, so a row never quotes other weeks than a late step costs.
 */
export function planRows(trajectory: Pick<Trajectory, 'id'>, sessions: readonly SessionRecord[]): PlanRow[] {
  const rows = PLAN_STEPS.map((step): PlanRow => {
    const said = firstWords(sessions, SIGNAL[step]);
    return { step, owner: said?.speakerRole ?? null, quote: said?.content ?? null };
  });
  const rank = (step: PlanStep) => [...`${trajectory.id}:${step}`].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261) % 997;
  return rows.sort((a, b) => rank(a.step) - rank(b.step));
}

/** Reads a finished plan: `order` runs back from go-live. */
export function gradePlan(curriculum: Curriculum, trajectory: Pick<Trajectory, 'clusterId' | 'verticalId' | 'seatId'>, order: PlanStep[]): MutualPlan {
  const lead = leadTimes(curriculum, trajectory);
  const weeks: Record<PlanStep, number> = { test: TEST_WEEKS, legal: lead.paper_weeks, approvals: lead.decision_weeks, signature: 0 };
  const place = (step: PlanStep) => order.indexOf(step);
  // A step is late when something that waits for it was placed earlier in time.
  const late = PLAN_STEPS.filter((step) => BEFORE[step].some((next) => place(next) > place(step)));
  const worst = late.sort((a, b) => weeks[b] - weeks[a])[0];
  return { order, slip: worst ? weeks[worst] : 0, ...(worst ? { late: worst } : {}) };
}

/** Once only the steps that start together are left, there is nothing more to decide. */
export function planSettled(order: PlanStep[]): boolean {
  const left = PLAN_STEPS.filter((step) => !order.includes(step));
  return left.length < 2 || left.every((step) => left.every((other) => !BEFORE[step].includes(other)));
}
