import type { RoomRules, SignalId } from '@/lib/curriculum/schema';

/**
 * The anchor (Round 8, T3): one sentence that names what this meeting must leave with, built from its target signals.
 * The huddle says it, the title card says it, the room's top line holds it and the debrief answers it first.
 */
export function anchorFor(huddle: RoomRules['huddle'], targets: readonly SignalId[], boss = false): string {
  if (boss || targets.length === 0) return huddle.anchor_boss;
  const [a, b] = targets.map((signal) => huddle.signals[signal] ?? signal);
  return b ? huddle.anchor_two.replace('{a}', a).replace('{b}', b) : huddle.anchor_one.replace('{a}', a ?? '');
}
