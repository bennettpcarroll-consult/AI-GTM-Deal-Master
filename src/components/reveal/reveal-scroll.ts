/**
 * Scroll follows the newest beat, by the smallest amount that shows it below the sticky header.
 * Pure: the room applies the result. A learner who scrolls up is reading history, so auto-scroll stops.
 */

export interface Box {
  top: number;
  bottom: number;
}

export function anchorDelta(input: {
  headerBottom: number;
  floor: number;
  target: Box;
  keep: Box | null;
  userScrolledUp: boolean;
  /** Clearance under the sticky header. */
  headerGap?: number;
  /** Clearance above the footer. */
  floorGap?: number;
}): number {
  if (input.userScrolledUp) return 0;
  const header = input.headerBottom + (input.headerGap ?? 8);
  const floor = input.floor - (input.floorGap ?? 16);
  let delta = Math.max(0, input.target.bottom - floor);
  // Keep the earlier line when both it and the newest beat fit. When they do not, the newest beat wins.
  if (input.keep && input.keep.top - delta < header) {
    const kept = Math.max(0, input.keep.top - header);
    const targetFits = input.target.bottom - kept <= floor && input.target.top - kept >= header;
    if (targetFits) delta = kept;
  }
  if (input.target.top - delta < header) delta = input.target.top - header;
  return delta;
}

/** Scroll by this after a fold so the element under the finger stays visually put. */
export function foldCompensation(beforeTop: number, afterTop: number): number {
  return afterTop - beforeTop;
}

/** A wheel, a touch or an upward scroll that this code did not start. */
export function scrollCameFromUser(input: { deltaY: number; fromCode: boolean }): boolean {
  if (input.fromCode) return false;
  return input.deltaY < 0;
}
