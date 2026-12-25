import { CHANGE_EVENT, SELLER_PROFILE_KEY, STORAGE_KEY } from './constants';
import { emptyAppState, type AppState } from './store';
import type { MutualPlan } from './mutual-plan';
import type { PriceMove } from './meeting-result';
import type { OnboardingState } from './onboarding';
import { unsaved } from './unsaved';

function isAppState(value: unknown): value is AppState {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { version?: unknown; trajectories?: unknown };
  return candidate.version === 1 && Array.isArray(candidate.trajectories);
}

/** The only module that touches localStorage. */
export function loadAppState(): AppState {
  if (typeof window === 'undefined') return emptyAppState();
  if (unsaved.state) return unsaved.state;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyAppState();
    const parsed: unknown = JSON.parse(raw);
    return isAppState(parsed) ? parsed : emptyAppState();
  } catch {
    return emptyAppState();
  }
}

/** Changes the saved state and tells every open screen. */
export function updateAppState(change: (state: AppState) => AppState): AppState {
  const next = change(loadAppState());
  saveAppState(next);
  return next;
}

/**
 * Whether this browser already holds a path, read without building the app state, so the front door can offer
 * "Resume" without loading the store.
 */
export function hasSavedPath(): boolean {
  if (typeof window === 'undefined') return false;
  if (unsaved.state) return unsaved.state.trajectories.length > 0;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isAppState(parsed) && parsed.trajectories.length > 0;
  } catch {
    return false;
  }
}

/**
 * The meeting in progress: which room, and the move picked at each step. It lives in sessionStorage, so a refresh
 * resumes the same turn in the same tab (QA 2026-11-30, A-048), and closing the tab forgets it.
 */
export const MEETING_KEY = 'deal-master:meeting';
export interface SavedMeeting {
  key: string;
  moves: number[];
  /** The answer already given to the price squeeze, so a refresh cannot take it back. */
  price?: PriceMove;
  /** The plan already agreed in this meeting: it stands too. */
  plan?: MutualPlan;
}

export function loadMeeting(): SavedMeeting | null {
  if (typeof window === 'undefined') return null;
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(MEETING_KEY) ?? 'null');
    const meeting = parsed as SavedMeeting | null;
    return meeting && typeof meeting.key === 'string' && Array.isArray(meeting.moves) && meeting.moves.every((move) => Number.isInteger(move)) ? meeting : null;
  } catch {
    return null;
  }
}

export function saveMeeting(meeting: SavedMeeting | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (meeting) window.sessionStorage.setItem(MEETING_KEY, JSON.stringify(meeting));
    else window.sessionStorage.removeItem(MEETING_KEY);
  } catch {
    // Private mode or storage blocked: a refresh starts the meeting again, as before.
  }
}

/** Reveal analytics. A capped log, local only, so the room can be studied without a vendor. */
export const TRACK_KEY = 'dm-track';

export function loadTrackLog(): unknown {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TRACK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTrackLog(value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TRACK_KEY, JSON.stringify(value));
  } catch {
    // A blocked store still lets the page hear the event.
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    unsaved.state = null;
  } catch {
    unsaved.state = state;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * First-run signposts (src/lib/onboarding.ts): its own key, apart from deal progress, so resetting the tips never
 * touches a saved deal. Clear all data still removes it, so a cleared browser sees the tips again.
 */
export const ONBOARDING_KEY = 'dm_onboarding_v1';
export const ONBOARDING_EVENT = 'dm:onboarding';

/**
 * The stored signposts as raw JSON, or null; the caller runs parseOnboarding. Type-only import of the rules, so pages
 * that only read deals (the front door) do not ship them (perf budget).
 */
export function loadOnboarding(): unknown {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(window.localStorage.getItem(ONBOARDING_KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function saveOnboarding(state: OnboardingState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ONBOARDING_KEY, JSON.stringify({ ...state, activeCueId: null }));
  } catch {
    // Storage blocked: the tips still work for this page view.
  }
  window.dispatchEvent(new Event(ONBOARDING_EVENT));
}

/** Every key "Clear all data" removes, so a cleared browser is a brand-new learner. */
export const LOCAL_KEYS = [STORAGE_KEY, SELLER_PROFILE_KEY, TRACK_KEY, ONBOARDING_KEY] as const;
export const SESSION_KEYS = [MEETING_KEY] as const;

/**
 * Wipes every trace of the learner: paths, progress, seller profile, analytics and the meeting in progress.
 * The caller then sends the learner home, where the first tap opens setup (Benney, 2026-12-06).
 */
export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  unsaved.state = null;
  try {
    for (const key of LOCAL_KEYS) window.localStorage.removeItem(key);
    for (const key of SESSION_KEYS) window.sessionStorage.removeItem(key);
  } catch {
    // Storage blocked: nothing was saved to clear.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Portable backup envelope so solo sellers never lose career telemetry across browsers. */
export interface SaveBundle {
  format: 'deal-master-save';
  version: 1;
  exportedAt: string;
  state: AppState;
  sellerProfile?: { displayName: string; roleTitle: string; targetTrack?: string };
}

/** Pure serializer for a SaveBundle (used by both browser export and unit tests). */
export function serializeSaveBundle(
  state: AppState,
  sellerProfile?: SaveBundle['sellerProfile'],
  now: string = new Date().toISOString()
): string {
  const bundle: SaveBundle = {
    format: 'deal-master-save',
    version: 1,
    exportedAt: now,
    state,
    ...(sellerProfile ? { sellerProfile } : {})
  };
  return JSON.stringify(bundle, null, 2);
}

/** Pure parser/validator for an imported JSON save bundle. Returns null on invalid payloads. */
export function parseSaveBundle(raw: string): SaveBundle | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const candidate = parsed as Partial<SaveBundle>;
    if (candidate.format !== 'deal-master-save' || candidate.version !== 1) return null;
    if (!isAppState(candidate.state)) return null;
    return {
      format: 'deal-master-save',
      version: 1,
      exportedAt: typeof candidate.exportedAt === 'string' ? candidate.exportedAt : new Date().toISOString(),
      state: candidate.state,
      ...(candidate.sellerProfile && typeof candidate.sellerProfile.displayName === 'string'
        ? { sellerProfile: candidate.sellerProfile }
        : {})
    };
  } catch {
    return null;
  }
}

/** Exports the current browser's AppState and seller profile as a portable JSON string. */
export function exportSaveBundle(): string {
  const state = loadAppState();
  let sellerProfile: SaveBundle['sellerProfile'];
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(SELLER_PROFILE_KEY);
      if (raw) sellerProfile = JSON.parse(raw) as SaveBundle['sellerProfile'];
    } catch {
      // Ignore malformed profile
    }
  }
  return serializeSaveBundle(state, sellerProfile);
}

/** Validates and imports a portable JSON save bundle into browser storage. */
export function importSaveBundle(raw: string): { ok: true; state: AppState } | { ok: false; error: string } {
  const bundle = parseSaveBundle(raw);
  if (!bundle) return { ok: false, error: 'Invalid Deal Master save file.' };
  if (typeof window !== 'undefined') {
    saveAppState(bundle.state);
    if (bundle.sellerProfile) {
      try {
        window.localStorage.setItem(SELLER_PROFILE_KEY, JSON.stringify(bundle.sellerProfile));
      } catch {
        // Ignore storage quota error
      }
    }
  }
  return { ok: true, state: bundle.state };
}
