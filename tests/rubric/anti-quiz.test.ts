import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  cutInForBeat,
  deriveBackchannelThread,
  deriveSignalLedgerStatuses,
  discountBand,
  pushbackForBeat
} from '@/lib/anti-quiz';
import { loadCurriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS, type SignalId } from '@/lib/curriculum/schema';
import type { Pick } from '@/lib/deal-room';
import type { Binding } from '@/lib/simulator';
import { roomSource } from '../helpers/room';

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

  // The ACV floor is retired (Round 14, T2, 3 of 3; Benney's deal-mechanics brief): the deal's money is one Year 1 line
  // from tests/rubric/deal-economics.test.ts. The ledger still flips a verified signal at risk after a later trap.
  it('flips verified signals to at_risk after a subsequent trap', () => {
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

  it('produces role-only cut-ins for people who speak here, and Hold-the-Line pushbacks', () => {
    const beat = {
      id: 'b-metrics',
      kind: 'open' as const,
      skillId: 'm1_metrics',
      signal: 'metrics' as const,
      moves: []
    };
    // Nobody is announced who never speaks (2026-12-22): 1,386 of 1,414 "joined" badges were for a silent guest.
    expect(cutInForBeat(beat, 2, ['Gemma, Chief Credit Officer'])).toBeNull();
    const cutIn = cutInForBeat(beat, 2, ['Dana, CFO']);
    expect(cutIn).not.toBeNull();
    expect(cutIn!.role).toBe('CFO');

    // Round 14, T9 (3 of 3): the squeeze asks just past the desk's band, and a 3-year term trades inside it.
    const pushback = pushbackForBeat(beat, { asker: 'Dana, CFO', band: discountBand(200), line: 'Take 22% off Year 1.' }, curriculum.room.pushback);
    expect(pushback!.buyerChallenge).toBe('Take 22% off Year 1.');
    expect(pushbackForBeat(beat, null, curriculum.room.pushback)).toBeNull();
    expect(pushback).not.toBeNull();
    expect(pushback!.acvConcessionPct).toBe(0.22);
    expect(pushback!.bandTermPct).toBeLessThan(22);
    expect(pushback!.tradeLabel).toContain('3-year term');
  });

  it('wires BackchannelThread, the money line, Cut-Ins, and HoldTheLineInline with zero countdown clock (G07)', () => {
    const root = join(__dirname, '../..');
    const sheet = readFileSync(join(root, 'src/components/reveal/deal-sheet.tsx'), 'utf8');
    const thread = readFileSync(join(root, 'src/components/reveal/backchannel-thread.tsx'), 'utf8');
    const room = roomSource();
    const hold = readFileSync(join(root, 'src/components/reveal/hold-the-line.tsx'), 'utf8');

    expect(sheet).toContain('data-money-line');
    expect(sheet).not.toContain('% floor');
    expect(sheet).toContain('At risk');
    expect(sheet).toContain('<BackchannelThread');
    expect(thread).toContain('#call-backchannel');
    expect(thread).toContain('{onlineCount} online');
    // Proof chips are gone (2026-12-22): they changed no grade, so they asked for a choice that did not count.
    expect(room).not.toMatch(/ProofChip|Pin 2 proofs/);
    expect(room).toContain('<HoldTheLineInline');
    expect(room).toContain('activeCutIn');
    expect(hold).toContain('Hold the line');
    expect(room).not.toMatch(/setInterval|countdown|Hard stop/i);
  });

  it('wires Beat 1 & Beat 2 choreography', () => {
    const root = join(__dirname, '../..');
    const room = roomSource();
    const ribbon = readFileSync(join(root, 'src/components/reveal/deal-telemetry-ribbon.tsx'), 'utf8');
    expect(room).toContain('data-discovery-captured');
    expect(room).toContain('data-retest-triggered');
    expect(room).toContain('data-debrief-delta');
    expect(room).toContain('data-stage-gate-readout');
    // The full board folded into the meeting record (wave 4, 2026-12-22).
    expect(room).toContain('data-meeting-record');
    expect(ribbon).toContain('data-ledger-delta');
  });

  it('enforces asymmetric 600ms press-and-hold on Hold the Line defenses with instant concession and reduced-motion collapse (Wave 2)', () => {
    const root = join(__dirname, '../..');
    const hold = readFileSync(join(root, 'src/components/reveal/hold-the-line.tsx'), 'utf8');
    expect(hold).toContain('HOLD_MS = 600');
    expect(hold).toContain('data-hold-commit');
    expect(hold).toContain('data-holding');
    expect(hold).toContain('prefers-reduced-motion: reduce');
    expect(hold).toContain('requireHold: true');
    expect(hold).toContain('requireHold: false');
    expect(hold).toContain('hold-fill-bar');
    expect(hold).not.toMatch(/setInterval|countdown/i);
  });
});
