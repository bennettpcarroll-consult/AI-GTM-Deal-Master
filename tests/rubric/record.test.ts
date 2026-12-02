import { describe, expect, it } from 'vitest';
import { loadCurriculum, signalDefinitions } from '../../src/lib/curriculum/load';
import { TIERS, type ClusterId, type SignalId, type Tier, type VerticalId } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, roomDone, setUpRoom, type MoveKind, type RoomContext, type RoomState } from '../../src/lib/deal-room';
import { allPaths } from '../../src/lib/paths';
import { buildExchanges, exchangeStrings, type RecordRead } from '../../src/lib/record';
import { splitSpeaker, verdictWord } from '../../src/lib/reveal';
import type { Turn } from '../../src/lib/simulator';

const curriculum = loadCurriculum();
const labels = new Map(signalDefinitions(curriculum).map((definition) => [definition.id, definition.short]));
const signalLabel = (id: SignalId) => labels.get(id) ?? id;
const postureWords = new Set(Object.values(curriculum.room.posture));

function pickIndex(rc: RoomContext, rs: RoomState, kind: MoveKind): number {
  const beat = currentBeat(rc, rs);
  if (!beat) throw new Error('No beat');
  return beat.moves.findIndex((move) => move.kind === kind);
}

function play(clusterId: ClusterId, verticalId: VerticalId, tier: Tier, mode: 'drill' | 'boss', drillIndex: number, seatId?: string) {
  const { rc, state } = setUpRoom(curriculum, { clusterId, verticalId, tier, mode, drillIndex, ...(seatId ? { seatId } : {}) });
  let rs = state;
  const reads: Record<string, RecordRead> = {};
  for (let step = 0; step < 80 && !roomDone(rs); step += 1) {
    const before = rs.sim.turns.length;
    const { state: next, outcome } = chooseMove(rc, rs, pickIndex(rc, rs, 'elite'));
    const added = next.sim.turns.slice(before).filter((turn) => turn.speaker === 'buyer');
    const reply = added[0];
    if (reply) {
      reads[reply.id] = {
        verdict: verdictWord(outcome.verdict),
        thought: outcome.heard?.thought ?? '',
        by: outcome.heard?.by ?? reply.speakerRole,
        good: outcome.kind === 'elite'
      };
    }
    rs = next;
  }
  return { turns: rs.sim.turns, reads };
}

function allowed(turns: Turn[], reads: Record<string, RecordRead>): Set<string> {
  const set = new Set<string>(postureWords);
  for (const turn of turns) {
    set.add(turn.content);
    set.add(turn.speakerRole);
    const who = splitSpeaker(turn.speakerRole);
    if (who.name) set.add(who.name);
    if (who.role) set.add(who.role);
    if (turn.signal) set.add(signalLabel(turn.signal));
  }
  for (const read of Object.values(reads)) {
    if (read.verdict) set.add(read.verdict);
    if (read.thought) set.add(read.thought);
    if (read.by) set.add(read.by);
    const who = splitSpeaker(read.by);
    if (who.name) set.add(who.name);
  }
  return set;
}

describe('exchange record', () => {
  it('groups an opening, a pair and a chain, and gives an interrupt its own row', () => {
    const turns = [
      turn('a', 'buyer', 'Ada, CFO', 'We open here.'),
      turn('b', 'learner', 'You', 'What does that cost you?'),
      turn('c', 'buyer', 'Ada, CFO', 'It costs the quarter.', 'verbatim', 'metrics'),
      turn('d', 'buyer', 'Bea, CIO', 'And the audit slips.'),
      turn('e', 'buyer', 'Cal, CRO', 'I am cutting in.', undefined, undefined, true)
    ];
    const rows = buildExchanges(turns, { c: { verdict: 'Strong.', thought: 'A number.', by: 'Ada, CFO', good: true } }, signalLabel);
    expect(rows.map((row) => row.buyers.map((buyer) => buyer.id))).toEqual([['a'], ['c', 'd'], ['e']]);
    expect(rows[1]?.learner?.id).toBe('b');
    expect(rows[1]?.proof?.words).toBe('It costs the quarter.');
    expect(rows[1]?.proof?.label).toBe(signalLabel('metrics'));
    expect(rows[1]?.posture).toBe('up');
    expect(rows[0]?.proof).toBeNull();
  });

  it('shows proof only for a verbatim buyer turn, and a miss only as a down mark', () => {
    const turns = [
      turn('b', 'learner', 'You', 'Ask'),
      turn('c', 'buyer', 'Ada, CFO', 'A hint.', 'partial', 'metrics')
    ];
    const miss = buildExchanges(turns, { c: { verdict: 'Miss.', thought: 'Too soon.', by: 'Ada, CFO', good: false } }, signalLabel);
    expect(miss[0]?.proof).toBeNull();
    expect(miss[0]?.posture).toBe('down');
    expect(miss[0]?.heard?.thought).toBe('Too soon.');
  });

  it('renders no string that the session did not already hold, on every path', () => {
    const modes = [
      { mode: 'drill' as const, drillIndex: 0 },
      { mode: 'drill' as const, drillIndex: 1 },
      { mode: 'drill' as const, drillIndex: 2 },
      { mode: 'boss' as const, drillIndex: 0 }
    ];
    const invented: string[] = [];
    for (const path of allPaths(curriculum)) {
      for (const tier of TIERS) {
        for (const { mode, drillIndex } of modes) {
          const { turns, reads } = play(path.clusterId, path.verticalId, tier, mode, drillIndex, path.seatId);
          const corpus = allowed(turns, reads);
          const rows = buildExchanges(turns, reads, signalLabel);
          const verbatim = turns.filter((item) => item.reveal === 'verbatim' && item.signal);
          for (const item of verbatim) {
            const row = rows.find((candidate) => candidate.proof?.turnId === item.id);
            if (!row || row.proof?.words !== item.content) invented.push(`${path.where} missing proof ${item.id}`);
          }
          for (const row of rows) {
            if (row.proof && !turns.some((item) => item.id === row.proof?.turnId && item.reveal === 'verbatim' && item.content === row.proof.words)) {
              invented.push(`${path.where} proof is not a verbatim turn`);
            }
            for (const value of exchangeStrings(row)) {
              if (!corpus.has(value)) invented.push(`${path.where}: “${value.slice(0, 80)}”`);
            }
          }
        }
      }
    }
    expect(invented.slice(0, 12)).toEqual([]);
  });
});

function turn(id: string, speaker: Turn['speaker'], speakerRole: string, content: string, reveal?: Turn['reveal'], signal?: SignalId, interrupt?: boolean): Turn {
  return { id, speaker, speakerRole, content, ...(reveal ? { reveal } : {}), ...(signal ? { signal } : {}), ...(interrupt ? { interrupt: true } : {}) };
}
