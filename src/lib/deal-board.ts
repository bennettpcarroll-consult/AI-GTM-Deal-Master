import { SIGNAL_IDS, type SignalId, type Tier } from './curriculum/ids';
import type { Binding, Turn } from './simulator';
import { testedSignals } from './meeting-result';
import type { Trajectory } from './store';
import { signalDefinitions, type Curriculum } from './curriculum/load';

/**
 * One deal board (Round 12, T1; upgraded 2026-12-18 to 4-Stage Exit-Gate Matrix with qualification decay):
 * the eight MEDDPICC signals of this deal, each with its state and the buyer behind it, read the same way
 * by the Deal page, the debrief and the deal review. A signal is proven when the buyer states it verbatim;
 * a later statement replaces the earlier quote. If a later meeting fails on a previously proven signal,
 * qualification decays to `at_risk` (Re-test) while preserving the original buyer quote until re-verified.
 */
export type BoardState = 'open' | 'heard' | 'proven' | 'at_risk';

export type ProofLevel = 'claimed' | 'corroborated' | 'committed';

export interface BoardRow {
  signal: SignalId;
  label: string;
  state: BoardState;
  /** The buyer who proved it, as the transcript names them ("Name, Role" or a seated role). */
  by: string | null;
  quote: string | null;
  /** State changed in the latest meeting (newly proven, re-verified from at_risk, or shifted to at_risk). */
  moved: boolean;
  /** State before the latest meeting (used by the Debrief delta strip). */
  previousState?: BoardState;
  /** Deal meeting number (1–12) where this signal was most recently proven. */
  meetingNumber?: number | null;
  /** How strong the proof is: said once, proven again in another meeting, or backed by a dated step. Null until proven. */
  level: ProofLevel | null;
  /** Why a previously proven signal was reopened for re-test. */
  retestReason?: string | null;
}

interface Meeting {
  tier?: Tier;
  drillId?: string | null;
  passed?: boolean;
  tested?: SignalId[];
  live?: boolean;
  commitment?: { signal: SignalId; turnId: string } | null;
  bindings: Partial<Record<SignalId, Binding>>;
  transcript: Turn[];
}

function meetingNumberOf(curriculum: Curriculum, meeting: Meeting): number | null {
  if (!meeting.tier) return null;
  const rubric = curriculum.rubrics[meeting.tier];
  if (!rubric) return null;
  const idx = meeting.drillId ? rubric.drills.findIndex((drill) => drill.id === meeting.drillId) : -1;
  return (meeting.tier - 1) * 3 + Math.max(idx, 0) + 1;
}

/**
 * How strong each signal's proof is across the deal (rigor audit 2026-12-21, wave 5). One meeting is a claim, a second
 * meeting corroborates it, and a dated step commits it. A proof saved before levels existed counts as corroborated, so
 * no saved deal falls back.
 */
export function proofLevels(meetings: readonly Pick<Meeting, 'tier' | 'drillId' | 'bindings' | 'live' | 'commitment'>[]): Map<SignalId, ProofLevel> {
  const seen = new Map<SignalId, Set<string>>();
  const levels = new Map<SignalId, ProofLevel>();
  for (const meeting of meetings) {
    for (const binding of Object.values(meeting.bindings)) {
      if (binding?.bars !== 4) continue;
      const where = (seen.get(binding.signal) ?? new Set<string>()).add(`${meeting.tier}-${meeting.drillId}`);
      seen.set(binding.signal, where);
      const before = levels.get(binding.signal);
      if (before !== 'committed') levels.set(binding.signal, before === 'corroborated' || where.size > 1 || !meeting.live ? 'corroborated' : 'claimed');
    }
    if (meeting.commitment) levels.set(meeting.commitment.signal, 'committed');
  }
  return levels;
}

/** The level a signal proven in the meeting being played reads at: a second meeting confirms it, the same one again does not. */
export function liveLevel(prior: readonly BoardRow[], signal: SignalId, meeting: number | null): ProofLevel {
  const row = prior.find((candidate) => candidate.signal === signal);
  if (row?.state !== 'proven') return 'claimed';
  return row.level === 'claimed' && row.meetingNumber !== meeting ? 'corroborated' : (row.level ?? 'claimed');
}

/** The board after every drill of this deal, plus an optional meeting not yet saved (the debrief's own). */
export function dealBoard(curriculum: Curriculum, trajectory: Pick<Trajectory, 'sessions'>, current?: Meeting): BoardRow[] {
  const meetings: Meeting[] = [...trajectory.sessions.filter((session) => session.mode === 'drill'), ...(current ? [current] : [])];
  const definitions = signalDefinitions(curriculum);
  const rows = new Map<SignalId, BoardRow>();
  for (const signal of SIGNAL_IDS) {
    rows.set(signal, {
      signal,
      label: definitions.find((definition) => definition.id === signal)?.label ?? signal,
      state: 'open',
      by: null,
      quote: null,
      moved: false,
      previousState: 'open',
      meetingNumber: null,
      level: null,
      retestReason: null
    });
  }
  const dated = new Set<SignalId>();
  meetings.forEach((meeting, index) => {
    const last = index === meetings.length - 1;
    const n = meetingNumberOf(curriculum, meeting);
    if (last) {
      for (const row of rows.values()) {
        row.previousState = row.state;
        row.moved = false;
      }
    }
    const tested = testedSignals(meeting);
    for (const binding of Object.values(meeting.bindings)) {
      if (!binding) continue;
      const row = rows.get(binding.signal);
      if (!row) continue;
      if (binding.bars === 4) {
        const turn = meeting.transcript.find((candidate) => candidate.id === binding.transcript_turn_id);
        const before = row.state;
        // Hearing the signal again never replaces the dated step already agreed on it.
        const kept = dated.has(binding.signal);
        Object.assign(row, {
          state: 'proven' as BoardState,
          by: (kept ? null : turn?.speakerRole) ?? row.by,
          quote: (kept ? null : turn?.content) ?? row.quote,
          meetingNumber: (kept ? null : n) ?? row.meetingNumber ?? null,
          retestReason: null,
          moved: last && before !== 'proven'
        });
      } else if (meeting.passed === false && row.state === 'proven' && tested.has(binding.signal)) {
        // Qualification decay: a failed meeting that challenged a previously proven signal reopens it for re-test.
        Object.assign(row, {
          state: 'at_risk' as BoardState,
          retestReason: n ? `Reopened in meeting ${n} — needs buyer re-verification.` : 'Challenged in latest meeting — needs buyer re-verification.',
          moved: last
        });
      } else if (binding.bars === 3 && row.state === 'open') {
        row.state = 'heard';
      }
    }
    // A dated step is the buyer's strongest word on its signal, so the board quotes it.
    const agreed = meeting.commitment;
    const promised = agreed && rows.get(agreed.signal);
    const promise = agreed && meeting.transcript.find((candidate) => candidate.id === agreed.turnId);
    if (agreed) dated.add(agreed.signal);
    if (promised?.state === 'proven' && promise) Object.assign(promised, { by: promise.speakerRole, quote: promise.content, meetingNumber: n ?? promised.meetingNumber });
  });
  const strength = proofLevels(meetings);
  for (const row of rows.values()) {
    if (row.state === 'proven') row.level = strength.get(row.signal) ?? 'claimed';
  }
  return SIGNAL_IDS.map((signal) => rows.get(signal)!);
}

/** Stable signature for a board row's current verification state, used to track unseen New / Re-test flags. */
export function signalSignature(row: Pick<BoardRow, 'state' | 'meetingNumber' | 'quote'>): string {
  return `${row.state}:${row.meetingNumber ?? 0}:${row.quote ?? ''}`;
}

/** Builds a full seenSignals snapshot from the current board rows. */
export function boardSeenSnapshot(rows: BoardRow[]): Partial<Record<SignalId, string>> {
  const out: Partial<Record<SignalId, string>> = {};
  for (const row of rows) {
    if (row.state === 'proven' || row.state === 'at_risk') {
      out[row.signal] = signalSignature(row);
    }
  }
  return out;
}

/** Returns unseen newly proven signals and active at-risk signals requiring re-test. */
export function unseenBoardCounts(
  rows: BoardRow[],
  seen?: Partial<Record<SignalId, string>>
): { newSignals: SignalId[]; retestSignals: SignalId[] } {
  const newSignals: SignalId[] = [];
  const retestSignals: SignalId[] = [];
  for (const row of rows) {
    if (row.state === 'at_risk') {
      retestSignals.push(row.signal);
    } else if (row.state === 'proven') {
      const sig = signalSignature(row);
      const unseen = seen ? seen[row.signal] !== sig : row.moved;
      if (unseen) newSignals.push(row.signal);
    }
  }
  return { newSignals, retestSignals };
}

/** Fills "{name}" slots in board and stage copy. */
export const fillBoard = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

/**
 * A proven cell is never dashed. The dashed edge is only an open or heard target of this meeting.
 * Red/amber marks a slipped or at-risk signal.
 */
export function boardChrome(state: BoardState, highlighted: boolean, atRisk: boolean): { dashed: boolean; danger: boolean } {
  return { dashed: highlighted && state !== 'proven', danger: state === 'at_risk' || (atRisk && state !== 'proven') };
}

/** One line for the debrief: what this meeting won, and what is still open (scoped to the next stage gate when passed). Nothing won names the slip. */
export function meetingDelta(
  rows: Pick<BoardRow, 'label' | 'state' | 'moved'>[],
  slipped: string | null,
  words: { won: string; won_only: string; slipped: string; none: string },
  openOverride?: string[]
): string {
  const join = (list: string[]) => (list.length <= 1 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
  const won = rows.filter((row) => row.moved && row.state === 'proven').map((row) => row.label);
  const open = openOverride ?? rows.filter((row) => row.state !== 'proven').map((row) => row.label);
  if (won.length === 0) return slipped ?? words.none.replace('{open}', join(open));
  if (open.length === 0) return words.won_only.replace('{won}', join(won));
  return words.won.replace('{won}', join(won)).replace('{open}', join(open));
}
