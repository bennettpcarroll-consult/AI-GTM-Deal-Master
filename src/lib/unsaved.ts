import type { AppState } from './store';

/**
 * The state this browser refused to store (storage blocked or full). It is the one to read until a save works again, so
 * the session plays on; it ends with the tab, and the workspace says so. Its own file, so the error screen and the
 * layout can ask without shipping the store.
 */
export const unsaved: { state: AppState | null } = { state: null };

/** False once a save has failed: progress lives only in this tab. */
export function progressIsSaved(): boolean {
  return unsaved.state === null;
}
