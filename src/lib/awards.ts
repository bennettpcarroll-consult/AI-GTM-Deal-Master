import type { ClusterId, FamilyId } from './curriculum/schema';

/**
 * The trophy cabinet's art (Benney, 2026-12-09): one editorial ink-and-wash set drawn in the cast's world,
 * on a white ground so it sits on any paper surface with `mix-blend-multiply`. Keyed by the repo's own ids,
 * never by a label, so a renamed layer or family cannot point at the wrong trophy.
 * `tests/rubric/awards.test.ts` checks every file exists, is small, and has a white ground.
 * Ledger: docs/qa/2026-12-09-trophy-cabinet.md.
 */
const DIR = '/awards/editorial';

/** One sculpture per AI stack layer, won when a path on that layer closes. */
export const STACK_TROPHY: Record<ClusterId, string> = {
  compute_infra: `${DIR}/stack-compute-cloud-infra.webp`,
  foundation_models: `${DIR}/stack-foundation-models.webp`,
  data_context: `${DIR}/stack-data-context.webp`,
  agentic_harness: `${DIR}/stack-agentic-harness.webp`,
  vertical_agents: `${DIR}/stack-vertical-agents.webp`
};

/** One plate per skill family. */
export const FAMILY_PLATE: Record<FamilyId, string> = {
  fundamentals: `${DIR}/plate-sales-fundamentals.webp`,
  meddpicc: `${DIR}/plate-meddpicc.webp`,
  consumption: `${DIR}/plate-consumption-selling.webp`,
  executive: `${DIR}/plate-executive-selling.webp`
};

export const PRESIDENTS_CLUB_CUP = `${DIR}/presidents-club-cup.webp`;

export type AwardState = 'locked' | 'in_progress' | 'earned';

/**
 * How finished art reads in each state: a graphite sketch until there is progress, half-inked while it is
 * being earned, full wash once won. Filters and opacity only, so the change can fade and nothing shifts.
 */
export const AWARD_STATE_CLASS: Record<AwardState, string> = {
  locked: 'grayscale opacity-40',
  in_progress: 'grayscale opacity-70',
  earned: 'grayscale-0 opacity-100'
};

export function awardState(progress: number, earned: boolean): AwardState {
  if (earned) return 'earned';
  return progress > 0 ? 'in_progress' : 'locked';
}

export const ALL_AWARDS = [...Object.values(STACK_TROPHY), ...Object.values(FAMILY_PLATE), PRESIDENTS_CLUB_CUP];
