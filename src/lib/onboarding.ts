/**
 * First-run signposts (Benney, 2026-12-19, onboarding audit). One small store, `dm_onboarding_v1`, kept apart from
 * deal progress so resetting the tips never touches a saved deal. Pure logic, no React and no browser APIs: the
 * browser side lives in `src/components/onboarding.tsx`, and `src/lib/persistence.ts` is the only module that reads
 * or writes the key.
 *
 * Three patterns only: a micro-brief on the Deal page, a coachmark anchored to one live control, and a one-line hint
 * strip inside a container's own flow. At most one cue shows at a time (the single-cue mutex), every target control
 * completes its cue on first use, and returning sellers are seeded past the day-0 cues.
 */
import type { AppState, Trajectory } from './store';

export const ONBOARDING_VERSION = 1;

/** Every cue, in priority order: when two are eligible at once, the earlier one wins the mutex. */
export const CUE_IDS = [
  'onb_first_arrival',
  'onb_new_deal_brief',
  'onb_deal_switcher',
  'onb_huddle_strategy',
  'onb_room_controls',
  'onb_pin_proofs',
  'onb_brief_drawer',
  'onb_team_drawer',
  'onb_debrief_delta',
  'onb_skills_intro',
  'onb_settings_power'
] as const;
export type CueId = (typeof CUE_IDS)[number];

/** The new-deal brief completes per deal (`seenDeals`), never globally, so it has no `completed` flag. */
export type CompletableCue = Exclude<CueId, 'onb_new_deal_brief'>;
export const COMPLETABLE: readonly CompletableCue[] = /*#__PURE__*/ CUE_IDS.filter((id): id is CompletableCue => id !== 'onb_new_deal_brief');

export type CueKind = 'brief' | 'coachmark' | 'strip';
export const CUE_KIND: Record<CueId, CueKind> = {
  onb_first_arrival: 'brief',
  onb_new_deal_brief: 'brief',
  onb_deal_switcher: 'coachmark',
  onb_huddle_strategy: 'strip',
  onb_room_controls: 'strip',
  onb_pin_proofs: 'strip',
  onb_brief_drawer: 'coachmark',
  onb_team_drawer: 'coachmark',
  onb_debrief_delta: 'strip',
  onb_skills_intro: 'strip',
  onb_settings_power: 'coachmark'
};

/** The day-0 cues a returning seller (two meetings or more before this store existed) never needs. */
export const DAY_ZERO: readonly CompletableCue[] = [
  'onb_first_arrival',
  'onb_huddle_strategy',
  'onb_room_controls',
  'onb_pin_proofs',
  'onb_debrief_delta'
];

/** A coachmark or micro-brief body is one benefit: at most this many words once filled. */
export const MAX_CUE_WORDS = 18;

export interface OnboardingState {
  version: typeof ONBOARDING_VERSION;
  completed: Record<CompletableCue, boolean>;
  /** Deals (trajectory ids) whose entry brief was seen, dismissed or played past. */
  seenDeals: string[];
  /** When a cue last appeared (ISO time), for later cooldown tuning. */
  lastShownAt: string | null;
  /** The cue on screen right now. The live mutex runs in memory; this mirrors it and is cleared on load. */
  activeCueId: CueId | null;
}

export function defaultOnboarding(): OnboardingState {
  return {
    version: ONBOARDING_VERSION,
    completed: Object.fromEntries(COMPLETABLE.map((id) => [id, false])) as Record<CompletableCue, boolean>,
    seenDeals: [],
    lastShownAt: null,
    activeCueId: null
  };
}

/** Reads a stored value; anything malformed or from another version reads as absent. */
export function parseOnboarding(value: unknown): OnboardingState | null {
  if (typeof value !== 'object' || value === null) return null;
  const candidate = value as Partial<OnboardingState>;
  if (candidate.version !== ONBOARDING_VERSION || typeof candidate.completed !== 'object' || candidate.completed === null) return null;
  const base = defaultOnboarding();
  for (const id of COMPLETABLE) base.completed[id] = (candidate.completed as Record<string, unknown>)[id] === true;
  base.seenDeals = Array.isArray(candidate.seenDeals) ? candidate.seenDeals.filter((deal): deal is string => typeof deal === 'string') : [];
  base.lastShownAt = typeof candidate.lastShownAt === 'string' ? candidate.lastShownAt : null;
  return base;
}

/** Meetings played across every deal in this browser (drill sessions, passed or not). */
export function completedMeetings(app: AppState | null | undefined): number {
  return (app?.trajectories ?? []).reduce((sum, trajectory) => sum + trajectory.sessions.filter((session) => session.mode === 'drill').length, 0);
}

/**
 * The store on first load. A seller who played two meetings or more before the store existed skips the day-0 cues, and
 * every deal they already played counts as seen, so nobody is greeted as new on a deal they know.
 */
export function initialOnboarding(stored: OnboardingState | null, app: AppState | null | undefined): OnboardingState {
  if (stored) return stored;
  const fresh = defaultOnboarding();
  if (completedMeetings(app) < 2) return fresh;
  for (const id of DAY_ZERO) fresh.completed[id] = true;
  fresh.seenDeals = (app?.trajectories ?? []).filter((trajectory) => trajectory.sessions.length > 0).map((trajectory) => trajectory.id);
  return fresh;
}

export function isComplete(state: OnboardingState, id: CueId, dealId?: string): boolean {
  if (id === 'onb_new_deal_brief') return Boolean(dealId && state.seenDeals.includes(dealId));
  return state.completed[id];
}

export function completeCue(state: OnboardingState, id: CompletableCue): OnboardingState {
  return state.completed[id] ? state : { ...state, completed: { ...state.completed, [id]: true } };
}

export function markDealSeen(state: OnboardingState, dealId: string): OnboardingState {
  return state.seenDeals.includes(dealId) ? state : { ...state, seenDeals: [...state.seenDeals, dealId] };
}

/**
 * Which entry brief the Deal page shows for this deal, if any. The first-ever arrival explains the loop; any later
 * fresh deal (nothing played, not yet seen) gets its own one-line brief instead.
 */
export function entryCue(state: OnboardingState, app: AppState, trajectory: Trajectory): 'onb_first_arrival' | 'onb_new_deal_brief' | null {
  if (trajectory.sessions.length > 0) return null;
  if (!state.completed.onb_first_arrival) return completedMeetings(app) === 0 ? 'onb_first_arrival' : null;
  return state.seenDeals.includes(trajectory.id) ? null : 'onb_new_deal_brief';
}

/** The single-cue mutex: of every cue currently asking to show, only the first in priority order may. */
export function winningCue(claims: Iterable<CueId>): CueId | null {
  let best: CueId | null = null;
  for (const id of claims) if (best === null || CUE_IDS.indexOf(id) < CUE_IDS.indexOf(best)) best = id;
  return best;
}

export const fillCue = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

export const cueWords = (text: string) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
