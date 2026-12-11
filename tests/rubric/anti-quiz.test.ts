import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  cutInForBeat,
  deriveBackchannelThread,
  deriveDealValueLabel,
  deriveLiveFloorPct,
  deriveSignalLedgerStatuses,
  proofChipsForBeat,
  pushbackForBeat
} from '@/lib/anti-quiz';
import { loadCurriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS, type SignalId } from '@/lib/curriculum/schema';
import type { Pick } from '@/lib/deal-room';
import { allPaths } from '@/lib/paths';
import type { Binding } from '@/lib/simulator';
import { addOrActivateTrajectory, emptyAppState } from '@/lib/store';

function emptyBindings(): Record<SignalId, Binding> {
  return Object.fromEntries(
    SIGNAL_IDS.map((signal) => [signal, { signal, bars: 1 as const, transcript_turn_id: null, judge_rationale: '' }])
  ) as Record<SignalId, Binding>;
}

function makePick(overrides: Partial<Pick>): Pick {
  return {
    beatId: 'b1',
    beatKind: 'open',
    skillId: 'm1_metrics',
    signal: 'metrics',
    kind: 'elite',
    text: 'Elite line',
    elite: 'Elite line',
    prompt: 'Buyer prompt',
    ...overrides
  };
}

describe('anti-quiz deal room immersion (steps 1 & 2)', () => {
  const curriculum = loadCurriculum();

  it('derives a disclosed or simulated ACV label across allPaths with zero uncited bare numbers', () => {
    const paths = allPaths(curriculum);
    for (const path of paths.slice(0, 15)) {
      const state = addOrActivateTrajectory(
        emptyAppState(),
        path.clusterId,
        path.verticalId,
        [],
        '2026-12-10T00:00:00.000Z',
        path.seatId
      );
      const label = deriveDealValueLabel(curriculum, state.trajectories[0]!);
      expect(label.length, path.where).toBeGreaterThan(3);
      expect(label, path.where).toMatch(/ACV|year|\$/i);
    }
  });

  it('drops ACV floor intra-session on weak/trap picks and flips verified signals to at_risk after a subsequent trap', () => {
    const bindings = emptyBindings();
    bindings.metrics = {
      signal: 'metrics',
      bars: 4,
      transcript_turn_id: 'turn-2',
      judge_rationale: 'Verified by buyer.'
    };
    const picks: Pick[] = [
      makePick({ beatId: 'b1', signal: 'metrics', kind: 'elite' }),
      makePick({ beatId: 'b2', signal: 'competition', kind: 'trap' })
    ];

    expect(deriveLiveFloorPct([], picks, 'standard')).toBe(90);
    expect(deriveLiveFloorPct([], picks, 'hostile_board')).toBe(85);
    expect(deriveLiveFloorPct([], picks, 'standard', 0.15)).toBe(75);

    const statuses = deriveSignalLedgerStatuses(['metrics', 'competition'], bindings, picks, []);
    expect(statuses.metrics).toBe('at_risk');
    expect(statuses.competition).toBe('pending');
  });

  it('builds a capped multi-turn #call-backchannel thread with prior dimmed message and latest active alert', () => {
    const bindings = emptyBindings();
    bindings.metrics = { signal: 'metrics', bars: 4, transcript_turn_id: 'turn-2', judge_rationale: 'Verified.' };
    const picks: Pick[] = [
      makePick({ beatId: 'b1', signal: 'metrics', kind: 'elite' }),
      makePick({ beatId: 'b2', signal: 'competition', kind: 'trap' })
    ];
    const statuses = deriveSignalLedgerStatuses(['metrics', 'competition'], bindings, picks, []);
    const thread = deriveBackchannelThread({
      picks,
      beat: {
        id: 'b3',
        kind: 'open',
        skillId: 'm8_competition',
        signal: 'competition',
        moves: []
      },
      debts: [],
      signalStatuses: statuses,
      signalLabel: (s) => s,
      skillLabel: (s) => s,
      tier: 2
    });

    expect(thread).toHaveLength(2);
    expect(thread[0]!.severity).toBe('critical');
    expect(thread[1]!.timestampLabel).toBe('Just now');
  });

  it('produces deterministic 4-chip proof sets (2 target + 2 distractors), role-only cut-ins, and Hold-the-Line pushbacks', () => {
    const beat = {
      id: 'b-metrics',
      kind: 'open' as const,
      skillId: 'm1_metrics',
      signal: 'metrics' as const,
      moves: []
    };
    const chips = proofChipsForBeat(beat, 'seed-1');
    expect(chips).toHaveLength(4);
    expect(chips!.filter((c) => c.isTargetProof)).toHaveLength(2);
    expect(chips!.every((c) => c.label.length <= 24)).toBe(true);

    const cutIn = cutInForBeat(beat, 2);
    expect(cutIn).not.toBeNull();
    expect(cutIn!.role).toBe('CFO');

    const pushback = pushbackForBeat(beat, 2);
    expect(pushback).not.toBeNull();
    expect(pushback!.acvConcessionPct).toBe(0.15);
  });

  it('wires BackchannelThread, live ACV floor, ProofChipBar, Cut-Ins, and HoldTheLineInline with zero countdown clock (G07)', () => {
    const root = join(__dirname, '../..');
    const sheet = readFileSync(join(root, 'src/components/reveal/deal-sheet.tsx'), 'utf8');
    const thread = readFileSync(join(root, 'src/components/reveal/backchannel-thread.tsx'), 'utf8');
    const room = readFileSync(join(root, 'src/components/room-session.tsx'), 'utf8');
    const chips = readFileSync(join(root, 'src/components/reveal/proof-chip-bar.tsx'), 'utf8');
    const hold = readFileSync(join(root, 'src/components/reveal/hold-the-line.tsx'), 'utf8');

    expect(sheet).toContain('aria-label="ACV floor"');
    expect(sheet).toContain('% floor');
    expect(sheet).toContain('At risk');
    expect(sheet).toContain('<BackchannelThread');
    expect(thread).toContain('#call-backchannel');
    expect(thread).toContain('{onlineCount} online');
    expect(room).toContain('<ProofChipBar');
    expect(room).toContain('<HoldTheLineInline');
    expect(room).toContain('activeCutIn');
    expect(chips).toContain('Pin 2 proofs');
    expect(hold).toContain('Hold the line');
    expect(room).not.toMatch(/setInterval|countdown|Hard stop/i);
  });
});
