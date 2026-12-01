import { CHANGE_EVENT, STORAGE_KEY } from './constants';
import { emptyAppState, type AppState } from './store';

function isAppState(value: unknown): value is AppState {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { version?: unknown; trajectories?: unknown };
  return candidate.version === 1 && Array.isArray(candidate.trajectories);
}

/** The only module that touches localStorage. */
export function loadAppState(): AppState {
  if (typeof window === 'undefined') return emptyAppState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyAppState();
    const parsed: unknown = JSON.parse(raw);
    return isAppState(parsed) ? parsed : emptyAppState();
  } catch {
    return emptyAppState();
  }
}

/**
 * The meeting in progress: which room, and the move picked at each step. It lives in sessionStorage, so a refresh
 * resumes the same turn in the same tab (QA 2026-11-30, A-048), and closing the tab forgets it.
 */
const MEETING_KEY = 'deal-master:meeting';
export interface SavedMeeting {
  key: string;
  moves: number[];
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
const TRACK_KEY = 'dm-track';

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
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
