import type { DealKey } from './curriculum/deals';
import { loadAppState } from './persistence';

/**
 * A visitor points at, focuses or touches a way into a deal: fetch it now, so the room is ready when they arrive
 * (rigor audit 2026-12-21, wave 3). Loaded on demand, so the front door itself ships none of it.
 */
export function warmDeal(deal: DealKey | undefined): void {
  if (!deal) return;
  import('./curriculum/deals').then(({ preloadDeal }) => preloadDeal(deal)).catch(() => undefined);
}

/** The deal a returning learner would resume. */
export function warmActiveDeal(): void {
  const state = loadAppState();
  warmDeal(state.trajectories.find((item) => item.id === state.activeTrajectoryId) ?? state.trajectories[0]);
}
