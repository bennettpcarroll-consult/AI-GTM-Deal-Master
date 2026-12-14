import { SIGNAL_IDS, type SignalId } from './curriculum/schema';
import type { Binding, Turn } from './simulator';
import type { Trajectory } from './store';
import { signalDefinitions, type Curriculum } from './curriculum/load';

/**
 * One deal board (Round 12, T1, 2 of 2): the eight MEDDPICC signals of this deal, each with its state and the buyer
 * behind it, read the same way by the Deal page, the debrief and the deal review. It replaces the four counts the
 * deal used to show (room chips, "2 / 2", "6/22", "6 verified"). A signal is proven once the buyer states it in any
 * meeting; a later statement replaces the earlier one, so a reframed metric shows its newest words (A-006).
 */
export type BoardState = 'open' | 'heard' | 'proven';

export interface BoardRow {
  signal: SignalId;
  label: string;
  state: BoardState;
  /** The buyer who proved it, as the transcript names them ("Name, Role" or a seated role). */
  by: string | null;
  quote: string | null;
  /** Proven in the latest meeting and not before. */
  moved: boolean;
}

interface Meeting {
  bindings: Partial<Record<SignalId, Binding>>;
  transcript: Turn[];
}

/** The board after every drill of this deal, plus an optional meeting not yet saved (the debrief's own). */
export function dealBoard(curriculum: Curriculum, trajectory: Pick<Trajectory, 'sessions'>, current?: Meeting): BoardRow[] {
  const meetings: Meeting[] = [...trajectory.sessions.filter((session) => session.mode === 'drill'), ...(current ? [current] : [])];
  const definitions = signalDefinitions(curriculum);
  const rows = new Map<SignalId, BoardRow>();
  for (const signal of SIGNAL_IDS) {
    rows.set(signal, { signal, label: definitions.find((definition) => definition.id === signal)?.label ?? signal, state: 'open', by: null, quote: null, moved: false });
  }
  meetings.forEach((meeting, index) => {
    const last = index === meetings.length - 1;
    for (const binding of Object.values(meeting.bindings)) {
      if (!binding) continue;
      const row = rows.get(binding.signal);
      if (!row) continue;
      if (binding.bars === 4) {
        const turn = meeting.transcript.find((candidate) => candidate.id === binding.transcript_turn_id);
        const before = row.state;
        Object.assign(row, { state: 'proven', by: turn?.speakerRole ?? row.by, quote: turn?.content ?? row.quote, moved: last && before !== 'proven' });
      } else if (binding.bars === 3 && row.state === 'open') {
        row.state = 'heard';
      }
    }
  });
  return SIGNAL_IDS.map((signal) => rows.get(signal)!);
}

/** Fills "{name}" slots in board and stage copy. */
export const fillBoard = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

/**
 * A proven cell is never dashed. The dashed edge is only an open or heard target of this meeting.
 * Red is a slipped or at-risk signal that is still unproven.
 */
export function boardChrome(state: BoardState, highlighted: boolean, atRisk: boolean): { dashed: boolean; danger: boolean } {
  return { dashed: highlighted && state !== 'proven', danger: atRisk && state !== 'proven' };
}

/** One line for the debrief: what this meeting won, and what is still open. Nothing won names the slip. */
export function meetingDelta(
  rows: Pick<BoardRow, 'label' | 'state' | 'moved'>[],
  slipped: string | null,
  words: { won: string; won_only: string; slipped: string; none: string }
): string {
  const join = (list: string[]) => (list.length <= 1 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
  const won = rows.filter((row) => row.moved && row.state === 'proven').map((row) => row.label);
  const open = rows.filter((row) => row.state !== 'proven').map((row) => row.label);
  if (won.length === 0) return slipped ?? words.none.replace('{open}', join(open));
  if (open.length === 0) return words.won_only.replace('{won}', join(won));
  return words.won.replace('{won}', join(won)).replace('{open}', join(open));
}
