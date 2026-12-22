import type { Curriculum } from './curriculum/load';
import { SIGNAL_IDS, type SignalId } from './curriculum/ids';
import { proofLevels } from './deal-board';
import { endingOf, sessionMeeting, type Ending } from './deal-life';
import { testedSignals } from './meeting-result';
import type { SessionRecord, Trajectory } from './store';

/**
 * Where the deal stands, as the buyer moves through buying it (Round 14, T5, 3 of 3; Benney: "real deal mechanics and
 * actual tension in the progression"): Discovery, Validation, Business case, Procurement, Closed won. Each stage has
 * named exit criteria (room.json forecast.gates), cumulative: a signal counts once the buyer has stated it in any meeting
 * of this deal (Round 12, T4). The final review closes the deal. A stage can fall back: when the latest meeting ended
 * with a walk-out or open signals, the deal slips one stage until a meeting is won, and the signals that
 * meeting tested reopen. Signals it never raised stay proven. Time spent, clicks and learner text never move it.
 */
export interface Forecast {
  /** 0 Discovery, 1 Validation, 2 Business case, 3 Procurement, 4 Closed won. */
  stage: 0 | 1 | 2 | 3 | 4;
  label: string;
  /** MEDDPICC signals proven in the buyer's words across the deal, out of eight. */
  verified: number;
  slots: number;
  /** What the next stage still needs, in board order. Empty at Closed won. */
  needs: SignalId[];
  /** The needs already proven once: the stage asks for them again from another meeting. */
  again: SignalId[];
  /** Procurement moves on dated steps, one for each of meetings 9 to 12: how many are agreed. Null before it, and on deals saved without them. */
  dates: { agreed: number; total: number } | null;
  /** Set when the latest meeting had no next step: the stage it fell from and that meeting's number on the deal. */
  slipped: { from: string; meeting: number } | null;
  /** The deal is over and was not won: No decision or Closed lost. The label says which. */
  ended: Ending | null;
}

/**
 * Every signal currently verified in the buyer's words across the deal.
 * Chronological: a verbatim proof (`bars === 4`) verifies a signal; if a later failed meeting
 * challenges that signal (`passed === false` with `bars < 4`), qualification decays to at-risk
 * and holds stage advancement until re-verified by buyer proof.
 */
export function provenSignals(trajectory: Pick<Trajectory, 'sessions'>): Set<SignalId> {
  const active = new Set<SignalId>();
  for (const session of trajectory.sessions.filter((s) => s.mode === 'drill')) {
    const tested = testedSignals(session);
    for (const binding of Object.values(session.bindings)) {
      if (!binding) continue;
      if (binding.bars === 4) active.add(binding.signal);
      else if (session.passed === false && tested.has(binding.signal)) active.delete(binding.signal);
    }
  }
  return active;
}

/** Business case: its signals open Procurement, so they must hold in two meetings. */
const TWICE_GATE = 2;
const DATED = { from: 9, to: 12 } as const;

/** The dated steps buyers agreed across meetings 9 to 12. A meeting that missed one can still win it when it is held again. */
export function datedSteps(trajectory: Pick<Trajectory, 'sessions'>): { agreed: number; total: number; missed: number } | null {
  const held = new Map<number, boolean>();
  for (const session of trajectory.sessions) {
    const n = sessionMeeting(session);
    if (session.mode !== 'drill' || n < DATED.from) continue;
    // A late meeting saved before dated steps existed never offered one, so this deal is not scored on them.
    if (session.commitment === undefined) return null;
    held.set(n, Boolean(session.commitment) || Boolean(held.get(n)));
  }
  const agreed = [...held.values()].filter(Boolean).length;
  return { agreed, total: DATED.to - DATED.from + 1, missed: held.size - agreed };
}

/** What a stage still needs, in words: "Competition", or "Competition again" when one meeting is not enough. */
export function needLabel(forecast: Pick<Forecast, 'again'>, signal: SignalId, label: string, words: { again: string }): string {
  return forecast.again.includes(signal) ? words.again.replace('{signal}', label) : label;
}

export function forecastFor(curriculum: Curriculum, trajectory: Trajectory): Forecast {
  const proven = provenSignals(trajectory);
  const { stages, gates } = curriculum.room.forecast;
  const levels = proofLevels(trajectory.sessions.filter((session) => session.mode === 'drill'));
  // Procurement opens only on proof that held twice: each signal of the gate before it, from a second meeting.
  const once = (signal: SignalId) => Boolean(gates[TWICE_GATE]?.includes(signal)) && proven.has(signal) && levels.get(signal) === 'claimed';
  const missing = (need: readonly SignalId[]) => SIGNAL_IDS.filter((signal) => need.includes(signal) && (!proven.has(signal) || once(signal)));
  // Cumulative gates in buying order: Discovery -> Validation -> Business case -> Procurement.
  let earned = 0;
  while (earned < gates.length && missing(gates.slice(0, earned + 1).flat()).length === 0) earned += 1;
  if (trajectory.finalReview?.passed) earned = 4;
  else earned = Math.min(earned, 3);
  // The latest meeting of the deal, if it ended with no next step, costs one stage until it is won.
  const latest = trajectory.sessions.filter((session) => session.mode === 'drill').at(-1);
  const drillIndex = latest?.drillId ? curriculum.rubrics[latest.tier].drills.findIndex((drill) => drill.id === latest.drillId) : -1;
  const ended = trajectory.ending ?? null;
  const slips = Boolean(!ended && latest && !latest.passed && earned > 0 && earned < 4);
  const stage = (slips ? earned - 1 : earned) as Forecast['stage'];
  const needs = stage >= 4 || ended ? [] : missing(gates.slice(0, Math.min(stage + 1, gates.length)).flat());
  return {
    stage,
    label: ended ? curriculum.room.forecast[ended.kind] : stages[stage],
    verified: SIGNAL_IDS.filter((signal) => proven.has(signal)).length,
    slots: SIGNAL_IDS.length,
    needs,
    again: needs.filter(once),
    dates: stage === 3 && !ended ? datedSteps(trajectory) : null,
    slipped: slips && latest ? { from: stages[earned], meeting: (latest.tier - 1) * 3 + Math.max(drillIndex, 0) + 1 } : null,
    ended
  };
}

/**
 * The forecast with this meeting on the books: the climax of a drill shows the stage before and after, so the deal
 * visibly moves when it moves (UX teardown R1, opportunity 2). It takes the graded session the debrief will save, so the
 * room's last beat and the debrief can never name different stages.
 */
export function forecastWithMeeting(
  curriculum: Curriculum,
  trajectory: Trajectory,
  meeting: SessionRecord
): Forecast {
  const next = { ...trajectory, sessions: [...trajectory.sessions, meeting] };
  const ending = endingOf(next);
  return forecastFor(curriculum, ending ? { ...next, ending } : next);
}

/**
 * What the deal had proven outside one meeting (Round 12, T4): every other meeting's verbatim proof, so a meeting's
 * anchor tests what earlier meetings won and a retry of the same meeting still asks for its own targets.
 */
export function provenOutside(trajectory: Pick<Trajectory, 'sessions'>, tier: number, drillId: string | null | undefined): Set<SignalId> {
  return provenSignals({ sessions: trajectory.sessions.filter((session) => !(session.tier === tier && session.drillId === drillId)) });
}
