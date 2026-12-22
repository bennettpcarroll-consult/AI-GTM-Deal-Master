'use client';

import { useEffect, useState } from 'react';
import { CHANGE_EVENT } from './constants';
import { dealsReady, loadDeals } from './curriculum/deals';
import { loadAppState, updateAppState } from './persistence';
import type { AppState } from './store';

// A head start: the learner's own deals are on their way while the page is still waking up.
if (typeof window !== 'undefined') loadDeals(loadAppState().trajectories).catch(() => undefined);

export type UpdateAppState = (change: (state: AppState) => AppState) => AppState;

/**
 * The learner's saved state, once the deals in it are in: a screen that gets a state can read every line of its deals.
 * `null` means still loading. A deal already in reads in the same tick; a new one waits for its own file.
 */
export function useAppState(): { state: AppState | null; update: UpdateAppState } {
  const [state, setState] = useState<AppState | null>(null);
  const [failure, setFailure] = useState<unknown>(null);
  // A deal that did not arrive goes to the route's error screen, which reloads once if the app is from an older deploy.
  if (failure) throw failure;

  useEffect(() => {
    let open = true;
    const sync = () => {
      const next = loadAppState();
      if (dealsReady(next.trajectories)) return setState(next);
      loadDeals(next.trajectories).then(
        // Read again: a change made while the file was on its way is the one to show.
        () => open && sync(),
        (error: unknown) => open && setFailure(error ?? new Error('A deal did not load'))
      );
    };
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      open = false;
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return { state, update: updateAppState };
}
