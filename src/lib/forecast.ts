import type { Curriculum } from './curriculum/load';
import { TIERS } from './curriculum/schema';
import type { Trajectory } from './store';

/**
 * The deal's forecast category, in the language every AE and manager already uses.
 * It moves only on verified buyer proof: each pillar's target signals are proof slots, a slot
 * fills when a buyer states that signal verbatim in a drill of that pillar, and the final review
 * closes the deal. Time spent, clicks and learner text never move it.
 */
export interface Forecast {
  /** 0 Pipeline, 1 Best case, 2 Commit, 3 Closed won. */
  stage: 0 | 1 | 2 | 3;
  label: string;
  verified: number;
  slots: number;
}

/** Every (pillar, signal) pair the drills target, once. */
export function proofSlots(curriculum: Curriculum): string[] {
  return [...new Set(TIERS.flatMap((tier) => curriculum.rubrics[tier].drills.flatMap((drill) => drill.target_signals.map((signal) => `${tier}:${signal}`))))];
}

export function forecastFor(curriculum: Curriculum, trajectory: Trajectory): Forecast {
  const slots = proofSlots(curriculum);
  const filled = new Set(
    trajectory.sessions
      .filter((session) => session.mode === 'drill')
      .flatMap((session) =>
        Object.entries(session.bindings)
          .filter(([, binding]) => binding.bars === 4)
          .map(([signal]) => `${session.tier}:${signal}`)
      )
  );
  const verified = slots.filter((slot) => filled.has(slot)).length;
  const share = verified / Math.max(1, slots.length);
  const { stages, best_case_at, commit_at } = curriculum.room.forecast;
  const stage: Forecast['stage'] = trajectory.finalReview?.passed ? 3 : share >= commit_at ? 2 : share >= best_case_at ? 1 : 0;
  return { stage, label: stages[stage], verified, slots: slots.length };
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
