/**
 * The Monday follow-up (UX teardown R2, C14 / AG-UX-24 + AG-L-08): what a seller sends within the hour, built from the
 * meeting itself. Confirmed lines are the buyer's own words from bound buyer turns only (the evidence invariant), gaps
 * name the signals still unverified, and the next step names who is in the next meeting. Zero typing: copy, never edit.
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
}

export function compileFollowUp(input: {
  signals: SignalId[];
  bindings: Record<SignalId, { bars: number; transcript_turn_id: string | null }>;
  transcript: FollowUpTurn[];
  label: (signal: SignalId) => string;
  nameOf: (speakerRole: string) => string;
  next: string | null;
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
  return { confirmed, gaps, next: input.next };
}

/** Plain text for the clipboard: short lines a seller can paste into an email as is. Fixed words come from `room.json`. */
export function followUpText(followUp: FollowUp, words: { open: string; none: string; gaps: string; next: string }): string {
  const lines = [words.open];
  for (const item of followUp.confirmed) lines.push(`- ${item.label}: "${item.quote}" (${item.by})`);
  if (followUp.confirmed.length === 0) lines.push(`- ${words.none}`);
  if (followUp.gaps.length > 0) lines.push(`${words.gaps} ${followUp.gaps.map((gap) => gap.label).join(', ')}.`);
  if (followUp.next) lines.push(`${words.next} ${followUp.next}`);
  return lines.join('\n');
}
