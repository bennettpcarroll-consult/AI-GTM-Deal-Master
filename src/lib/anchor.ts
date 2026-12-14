import type { RoomRules, SignalId } from '@/lib/curriculum/schema';

/**
 * The anchor (Round 8, T3): one sentence that names what this meeting must leave with, built from its target signals.
 * The huddle says it, the title card says it, the room's top line holds it and the debrief answers it first.
 */
/**
 * Never asked twice (Round 12, T4; Benney's no-repeat rule; Grok A-004, Claude C-004): a signal the buyer proved in an
 * earlier meeting of this deal is named by its test ("their number holding under pressure"), not asked for again.
 * `proven` holds the signals proven before this meeting.
 */
export function phraseFor(huddle: RoomRules['huddle'], signal: SignalId, proven: ReadonlySet<SignalId>): string {
  return (proven.has(signal) ? huddle.tested[signal] : huddle.signals[signal]) ?? signal;
}

export function anchorFor(huddle: RoomRules['huddle'], targets: readonly SignalId[], boss = false, proven: ReadonlySet<SignalId> = new Set()): string {
  if (boss || targets.length === 0) return huddle.anchor_boss;
  const [a, b] = targets.map((signal) => phraseFor(huddle, signal, proven));
  return b ? huddle.anchor_two.replace('{a}', a).replace('{b}', b) : huddle.anchor_one.replace('{a}', a ?? '');
}

/**
 * The debrief's first line (Round 8, T7): the anchor, answered. What the meeting won, then every signal still missing,
 * each in the anchor's own words, so the sentence you walked in with is the sentence you are judged on.
 */
export function anchorAnswer(huddle: RoomRules['huddle'], targets: readonly SignalId[], verified: (signal: SignalId) => boolean, proven: ReadonlySet<SignalId> = new Set()): string {
  const phrase = (signal: SignalId) => phraseFor(huddle, signal, proven);
  const join = (list: string[]) => (list.length <= 1 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
  const won = targets.filter(verified).map(phrase);
  const missing = targets.filter((signal) => !verified(signal)).map(phrase);
  if (missing.length === 0) return huddle.left_with.replace('{a}', join(won));
  if (won.length === 0) return huddle.left_without.replace('{a}', join(missing));
  return `${huddle.left_with.replace('{a}', join(won))} ${huddle.still_missing.replace('{a}', join(missing))}`;
}
