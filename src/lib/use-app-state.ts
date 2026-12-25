'use client';

import { useRef, useSyncExternalStore } from 'react';
import { CHANGE_EVENT, STORAGE_KEY } from './constants';
import { dealsReady, loadDeals } from './curriculum/deals';
import { loadAppState, updateAppState } from './persistence';
import type { AppState } from './store';

export type UpdateAppState = (change: (state: AppState) => AppState) => AppState;

/** `settled`: the state is the saved one and every line of its deals is in. Until then a newly opened screen waits. */
interface Shown {
  state: AppState | null;
  settled: boolean;
  failure?: unknown;
}

/**
 * One copy of the saved state for every screen (audit 2026-12-25). It outlives a page change, so the next screen opens
 * on it in one pass instead of drawing "Loading…" first and reading storage again.
 */
const WAITING: Shown = { state: null, settled: false };
let shown = WAITING;
const screens = new Set<() => void>();

function show(next: Shown): void {
  shown = next;
  screens.forEach((redraw) => redraw());
}

function sync(): void {
  const state = loadAppState();
  if (dealsReady(state.trajectories)) return show({ state, settled: true });
  show({ state: shown.state, settled: false });
  loadDeals(state.trajectories).then(
    // Read again: a change made while the file was on its way is the one to show.
    sync,
    // With no screen open yet this was only a head start: the first screen asks again.
    (error: unknown) => screens.size > 0 && show({ ...shown, failure: error ?? new Error('A deal did not load') })
  );
}

// A head start: the learner's own deals are on their way while the page is still waking up.
if (typeof window !== 'undefined') {
  sync();
  window.addEventListener(CHANGE_EVENT, sync);
  // Another tab saved. A cleared store arrives with no key.
  window.addEventListener('storage', (event) => (event.key === null || event.key === STORAGE_KEY) && sync());
}

function subscribe(redraw: () => void): () => void {
  screens.add(redraw);
  if (screens.size === 1 && !shown.settled) sync();
  return () => {
    screens.delete(redraw);
    // The screen that could not open is gone, so the next one gets a fresh try.
    if (screens.size === 0 && shown.failure) shown = { state: shown.state, settled: false };
  };
}

/**
 * The learner's saved state, once the deals in it are in: a screen that gets a state can read every line of its deals.
 * `null` means still loading. While a new deal loads, an open screen keeps what it shows and a newly opened one waits.
 */
export function useAppState(): { state: AppState | null; update: UpdateAppState } {
  const now = useSyncExternalStore(subscribe, () => shown, () => WAITING);
  const last = useRef<AppState | null>(null);
  // A deal that did not arrive goes to the route's error screen, which reloads once if the app is from an older deploy.
  if (now.failure) throw now.failure;
  if (now.settled) last.current = now.state;
  return { state: last.current, update: updateAppState };
}
