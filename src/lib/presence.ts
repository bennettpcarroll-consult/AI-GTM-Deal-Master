import { posture, type Posture, type RoomState } from './deal-room';

/**
 * Posture for one seat. A cooling move marks the person it answered, not the whole table.
 * A seat that has not spoken and has not been cooled stays Open.
 */
export function presencePosture(state: RoomState, role: string, spoken: boolean): Posture {
  const cooled = (state.cold ?? []).includes(role);
  if (!spoken && !cooled) return 'open';
  if (state.walkedOut) return 'gone';
  const base = posture(state.mood, false);
  if (base === 'checking_out') return 'checking_out';
  if (cooled) return 'guarded';
  if (base === 'leaning_in') return 'leaning_in';
  return 'open';
}
