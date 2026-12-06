import type { Curriculum } from './curriculum/load';
import { TIERS } from './curriculum/schema';
import type { SessionRecord, Trajectory } from './store';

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

/** `live` is a drill still in progress: the room's ledger moves the forecast the moment a buyer verifies, not at the debrief. */
export function forecastFor(curriculum: Curriculum, trajectory: Pick<Trajectory, 'sessions' | 'finalReview'>, live?: Pick<SessionRecord, 'tier' | 'bindings'>): Forecast {
  const slots = proofSlots(curriculum);
  const played: Pick<SessionRecord, 'tier' | 'bindings' | 'mode'>[] = live ? [...trajectory.sessions, { ...live, mode: 'drill' }] : trajectory.sessions;
  const filled = new Set(
    played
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
