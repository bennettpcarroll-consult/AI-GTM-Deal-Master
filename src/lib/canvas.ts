import { SIGNAL_IDS, type SignalId, type Tier } from './curriculum/schema';
import type { SessionRecord } from './store';

/**
 * The deal canvas: what the buyer has told you on this path, across every pillar.
 * One row per MEDDPICC signal. A row fills only from a buyer turn that verified it (bars 4),
 * and the words are that turn's own content: the canvas never writes or paraphrases a line.
 * The latest verified turn wins, so a later pillar's sharper answer replaces an earlier one.
 */
export interface CanvasRow {
  signal: SignalId;
  quote: { content: string; by: string; tier: Tier } | null;
}

export interface DealCanvas {
  rows: CanvasRow[];
  known: number;
}

export function dealCanvas(sessions: Pick<SessionRecord, 'tier' | 'bindings' | 'transcript'>[]): DealCanvas {
  const rows = SIGNAL_IDS.map((signal): CanvasRow => {
    for (const session of [...sessions].reverse()) {
      const binding = session.bindings[signal];
      if (binding?.bars !== 4) continue;
      const turn =
        session.transcript.find((candidate) => candidate.id === binding.transcript_turn_id && candidate.speaker === 'buyer') ??
        session.transcript.find((candidate) => candidate.speaker === 'buyer' && candidate.signal === signal && candidate.reveal === 'verbatim');
      if (turn?.content.trim()) return { signal, quote: { content: turn.content, by: turn.speakerRole, tier: session.tier } };
    }
    return { signal, quote: null };
  });
  return { rows, known: rows.filter((row) => row.quote).length };
}

type CanvasSession = Pick<SessionRecord, 'tier' | 'bindings' | 'transcript'>;

/**
 * The canvas as one meeting moves it: what the path already knew, and what this meeting adds. The room's ledger,
 * the debrief and the path's progress beat all light the same rows, so the deal reads as one deal everywhere.
 */
export function canvasMove(before: CanvasSession[], meeting: CanvasSession | null): { known: Set<SignalId>; fresh: Set<SignalId> } {
  const had = new Set(dealCanvas(before).rows.filter((row) => row.quote).map((row) => row.signal));
  const known = new Set(dealCanvas(meeting ? [...before, meeting] : before).rows.filter((row) => row.quote).map((row) => row.signal));
  return { known, fresh: new Set([...known].filter((signal) => !had.has(signal))) };
}
