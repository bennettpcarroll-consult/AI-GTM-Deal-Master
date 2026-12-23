import { seatPostureFor, type Posture, type RoomState } from './deal-room';

/**
 * Posture for one seat. Each person moves on their own: a miss cools who it answered, a strong move warms who it
 * answered. A seat that has not spoken and has not been cooled stays Open.
 */
export function presencePosture(state: RoomState, role: string, spoken: boolean): Posture {
  const cooled = (state.cold ?? []).includes(role);
  return !spoken && !cooled ? 'open' : seatPostureFor(state, role);
}
