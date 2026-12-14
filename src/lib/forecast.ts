import type { Curriculum } from './curriculum/load';
import { SIGNAL_IDS, type SignalId } from './curriculum/schema';
import type { Trajectory } from './store';

/**
 * The deal's forecast category, in the language every AE and manager already uses (Pipeline, Best case, Commit,
 * Closed won). It moves on named exit criteria, never on a share of curriculum slots (Round 12, T2: "Pipeline" read
 * after four signals were proven in the buyer's words). Best case and Commit each name the signals they need
 * (room.json forecast); a signal counts once the buyer has stated it in any meeting of this deal, whatever that
 * meeting targeted (T4, A-008). The final review closes the deal. Time spent, clicks and learner text never move it.
 */
export interface Forecast {
  /** 0 Pipeline, 1 Best case, 2 Commit, 3 Closed won. */
  stage: 0 | 1 | 2 | 3;
  label: string;
  /** MEDDPICC signals proven in the buyer's words across the deal, out of eight. */
  verified: number;
  slots: number;
  /** What the next stage still needs, in board order. Empty at Closed won. */
  needs: SignalId[];
}

/** Every signal a buyer has stated verbatim in any meeting of this deal. */
export function provenSignals(trajectory: Pick<Trajectory, 'sessions'>): Set<SignalId> {
  return new Set(
    trajectory.sessions
      .filter((session) => session.mode === 'drill')
      .flatMap((session) => Object.values(session.bindings).filter((binding) => binding.bars === 4).map((binding) => binding.signal))
  );
}

export function forecastFor(curriculum: Curriculum, trajectory: Trajectory): Forecast {
  const proven = provenSignals(trajectory);
  const { stages, best_case, commit } = curriculum.room.forecast;
  const missing = (need: readonly SignalId[]) => SIGNAL_IDS.filter((signal) => need.includes(signal) && !proven.has(signal));
  const stage: Forecast['stage'] = trajectory.finalReview?.passed ? 3 : missing(commit).length === 0 ? 2 : missing(best_case).length === 0 ? 1 : 0;
  const needs = stage === 0 ? missing(best_case) : stage === 1 ? missing(commit) : [];
  return { stage, label: stages[stage], verified: SIGNAL_IDS.filter((signal) => proven.has(signal)).length, slots: SIGNAL_IDS.length, needs };
}

/**
 * The forecast as it would read with this meeting's proof on the books: the climax of a drill shows the stage
 * before and after, so the deal visibly moves when it moves (UX teardown R1, opportunity 2). Same rule as forecastFor.
 */
export function forecastWithMeeting(
  curriculum: Curriculum,
  trajectory: Trajectory,
  tier: Trajectory['sessions'][number]['tier'],
  bindings: Trajectory['sessions'][number]['bindings']
): Forecast {
  const meeting = { mode: 'drill', tier, bindings } as Trajectory['sessions'][number];
  return forecastFor(curriculum, { ...trajectory, sessions: [...trajectory.sessions, meeting] });
}

/**
 * What the deal had proven outside one meeting (Round 12, T4): every other meeting's verbatim proof, so a meeting's
 * anchor tests what earlier meetings won and a retry of the same meeting still asks for its own targets.
 */
export function provenOutside(trajectory: Pick<Trajectory, 'sessions'>, tier: number, drillId: string | null | undefined): Set<SignalId> {
  return provenSignals({ sessions: trajectory.sessions.filter((session) => !(session.tier === tier && session.drillId === drillId)) });
}
