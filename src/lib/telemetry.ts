/**
 * A local ring buffer for reveal analytics. No vendor and no network.
 * Playwright can listen for `dm:track` on the window. The buffer caps at 200 events.
 */

import { loadTrackLog, saveTrackLog } from './persistence';

export interface TrackEvent {
  event: string;
  props: Record<string, unknown>;
  t: number;
}

const CAP = 200;

export function remember(buffer: TrackEvent[], event: TrackEvent, cap = CAP): TrackEvent[] {
  const next = buffer.concat(event);
  return next.length > cap ? next.slice(next.length - cap) : next;
}

export function track(event: string, props: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const entry: TrackEvent = { event, props, t: Date.now() };
  const parsed = loadTrackLog();
  const buffer = Array.isArray(parsed) ? (parsed as TrackEvent[]) : [];
  saveTrackLog(remember(buffer, entry));
  window.dispatchEvent(new CustomEvent('dm:track', { detail: entry }));
}
