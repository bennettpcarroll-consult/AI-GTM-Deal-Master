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

/**
 * The debrief's first line (Round 8, T7): the anchor, answered. What the meeting won, then every signal still missing,
 * each in the anchor's own words, so the sentence you walked in with is the sentence you are judged on.
 */
export function anchorAnswer(huddle: RoomRules['huddle'], targets: readonly SignalId[], verified: (signal: SignalId) => boolean): string {
  const phrase = (signal: SignalId) => huddle.signals[signal] ?? signal;
  const join = (list: string[]) => (list.length <= 1 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
  const won = targets.filter(verified).map(phrase);
  const missing = targets.filter((signal) => !verified(signal)).map(phrase);
  if (missing.length === 0) return huddle.left_with.replace('{a}', join(won));
  if (won.length === 0) return huddle.left_without.replace('{a}', join(missing));
  return `${huddle.left_with.replace('{a}', join(won))} ${huddle.still_missing.replace('{a}', join(missing))}`;
}
