/**
 * The Monday follow-up (UX teardown R2, C14 / AG-UX-24 + AG-L-08): what a seller sends within the hour, built from the
 * meeting itself. Confirmed lines are the buyer's own words from bound buyer turns only (the evidence invariant), gaps
 * name the signals still unverified, and the next step is the step the buyer set out, in their words (Round 12, T5). Zero typing: copy, never edit.
 */
import type { SignalId } from './curriculum/schema';

export interface FollowUpTurn {
  id: string;
  speaker: string;
  speakerRole?: string;
  content: string;
}

export interface FollowUp {
  confirmed: Array<{ signal: SignalId; label: string; quote: string; by: string }>;
  gaps: Array<{ signal: SignalId; label: string }>;
  next: string | null;
  /** The deal's sizing in one line, once the buyer has proven the volume (Round 14, B-022). */
  money?: string | null;
  /** The meeting was won on things a seller keeps to themselves, so the note thanks them and says no more. */
  kept?: boolean;
}

export function compileFollowUp(input: {
  signals: SignalId[];
  bindings: Record<SignalId, { bars: number; transcript_turn_id: string | null }>;
  transcript: FollowUpTurn[];
  label: (signal: SignalId) => string;
  nameOf: (speakerRole: string) => string;
  next: string | null;
  money?: string | null;
  kept?: boolean;
}): FollowUp {
  const confirmed: FollowUp['confirmed'] = [];
  const gaps: FollowUp['gaps'] = [];
  for (const signal of input.signals) {
    const binding = input.bindings[signal];
    const turn =
      binding.bars === 4 && binding.transcript_turn_id
        ? input.transcript.find((candidate) => candidate.id === binding.transcript_turn_id && candidate.speaker === 'buyer')
        : undefined;
    if (turn) confirmed.push({ signal, label: input.label(signal), quote: turn.content, by: input.nameOf(turn.speakerRole ?? '') });
    else gaps.push({ signal, label: input.label(signal) });
  }
  return { confirmed, gaps, next: input.next, money: input.money ?? null, ...(input.kept && confirmed.length === 0 && gaps.length === 0 ? { kept: true } : {}) };
}

/** Plain text for the clipboard: short lines a seller can paste into an email as is. Fixed words come from `room.json`. */
export function followUpText(followUp: FollowUp, words: { open: string; open_none: string; kept: string; none: string; gaps: string; next: string; money?: string }): string {
  // No "What I heard:" over nothing heard (Round 8, T7): a meeting that confirmed nothing opens plainly.
  const lines = [followUp.confirmed.length > 0 ? words.open : words.open_none];
  for (const item of followUp.confirmed) lines.push(`- ${item.label}: "${item.quote}" (${item.by})`);
  if (followUp.confirmed.length === 0) lines.push(followUp.kept ? words.kept : `- ${words.none}`);
  if (followUp.money && words.money) lines.push(`${words.money} ${followUp.money}`);
  if (followUp.gaps.length > 0) lines.push(`${words.gaps} ${followUp.gaps.map((gap) => gap.label).join(', ')}.`);
  if (followUp.next) lines.push(`${words.next} ${followUp.next}`);
  return lines.join('\n');
}

export interface DealBookEntry {
  key: string;
  tier: number;
  drillIndex: number;
  confirmed: FollowUp['confirmed'];
  gaps: FollowUp['gaps'];
}

/**
 * The Deal Book (R2, AG H2 + E1): every meeting's notes, from the sessions already saved on the path. The latest attempt
 * of each drill, newest first. Confirmed lines are the buyer's words from bound turns only; opened signals are the gaps.
 */
export function dealBook(
  sessions: Array<{
    tier: number;
    mode: string;
    drillId: string | null;
    createdAt: string;
    bindings: Record<SignalId, { bars: number; transcript_turn_id: string | null }>;
    transcript: FollowUpTurn[];
  }>,
  drillIndexOf: (tier: number, drillId: string) => number,
  label: (signal: SignalId) => string,
  nameOf: (speakerRole: string) => string,
  /** The drill's own target signals: a signal the meeting never reached stays a gap in the notes (Round 7, B-014). */
  targets: (tier: number, drillId: string) => SignalId[] = () => []
): DealBookEntry[] {
  const latest = new Map<string, (typeof sessions)[number]>();
  for (const session of sessions) {
    if (session.mode !== 'drill' || !session.drillId) continue;
    const key = `${session.tier}:${session.drillId}`;
    const seen = latest.get(key);
    if (!seen || seen.createdAt <= session.createdAt) latest.set(key, session);
  }
  return [...latest.entries()]
    .map(([key, session]) => {
      const opened = (Object.keys(session.bindings) as SignalId[]).filter((signal) => session.bindings[signal].bars >= 3);
      const signals = [...new Set([...targets(session.tier, session.drillId!).filter((signal) => session.bindings[signal]), ...opened])];
      const notes = compileFollowUp({ signals, bindings: session.bindings, transcript: session.transcript, label, nameOf, next: null });
      return { key, tier: session.tier, drillIndex: drillIndexOf(session.tier, session.drillId!), confirmed: notes.confirmed, gaps: notes.gaps, at: session.createdAt };
    })
    .filter((entry) => entry.confirmed.length > 0 || entry.gaps.length > 0)
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .map(({ at: _at, ...entry }) => entry);
}
