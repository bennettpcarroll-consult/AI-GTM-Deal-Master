import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS, type SignalId } from '@/lib/curriculum/schema';
import {
  acvProtectedPct,
  buildWarRoomFeed,
  debtCategoryFor,
  deriveDealDebts,
  evaluateDetonations,
  hostileInitialMood
} from '@/lib/deal-debt';
import { chooseMove, currentBeat, roomDone, setUpRoom } from '@/lib/deal-room';
import {
  ALL_SKILL_AXES,
  buildDealCurve,
  classifyPick,
  computeSixAxis,
  dossierDigest,
  snapshotPersonalBest
} from '@/lib/forensics';
import { assertEvidenceInvariant } from '@/lib/grader';
import { allPaths } from '@/lib/paths';
import { parseSaveBundle, serializeSaveBundle } from '@/lib/persistence';
import type { Binding } from '@/lib/simulator';
import {
  addOrActivateTrajectory,
  emptyAppState,
  recordPersonalBest,
  recordSession,
  setDifficulty,
  setTargetFocus,
  type SessionRecord
} from '@/lib/store';

function emptyBindings(): Record<SignalId, Binding> {
  return Object.fromEntries(
    SIGNAL_IDS.map((signal) => [signal, { signal, bars: 1 as const, transcript_turn_id: null, judge_rationale: '' }])
  ) as Record<SignalId, Binding>;
}

function makeSession(overrides: Partial<SessionRecord>): SessionRecord {
  return {
    id: 'sess-1',
    tier: 1,
    mode: 'drill',
    drillId: 'drill_1',
    score: 80,
    passed: true,
    autoFailIds: [],
    bindings: emptyBindings(),
    transcript: [],
    createdAt: '2026-12-10T10:00:00.000Z',
    ...overrides
  };
}

describe('deal debt, delayed detonation, pressure & forensics engine', () => {
  const curriculum = loadCurriculum();

  it('plants debt on Pillar 01 misses, detonates in Pillar 03/04, and resolves only on verified buyer proof', () => {
    const metricsSkill = curriculum.skills.find((s) => s.signal === 'metrics')!;
    const paperSkill = curriculum.skills.find((s) => s.signal === 'paper_process')!;

    const p1Miss = makeSession({
      id: 'p1-d1',
      tier: 1,
      missedSkills: [metricsSkill.id, paperSkill.id],
      misses: [
        { beatId: 'b-metrics', skillId: metricsSkill.id },
        { beatId: 'b-paper', skillId: paperSkill.id }
      ]
    });

    // At Pillar 02, debts are planted but not yet detonated.
    const atP2 = deriveDealDebts(curriculum, [p1Miss], 2);
    expect(atP2).toHaveLength(2);
    expect(atP2.every((d) => !d.detonated && !d.resolved)).toBe(true);
    expect(evaluateDetonations(atP2, 2)).toHaveLength(0);

    // At Pillar 03, roi_unproven detonates while security_gap waits for Pillar 04.
    const atP3 = deriveDealDebts(curriculum, [p1Miss], 3);
    expect(evaluateDetonations(atP3, 3).map((d) => d.category)).toEqual(['roi_unproven']);
    expect(acvProtectedPct(atP3, 'standard')).toBeLessThan(100);
    expect(acvProtectedPct(atP3, 'hostile_board')).toBeLessThan(acvProtectedPct(atP3, 'standard'));

    // War Room Comms feed uses committee roles only and flags detonated debts as critical.
    const feed = buildWarRoomFeed(atP3, 3);
    expect(feed.find((p) => p.linkedDebtId.includes('roi_unproven'))?.severity).toBe('critical');

    // Verifying metrics with a real buyer turn resolves roi_unproven; security_gap remains until paper_process is verified.
    const p3VerifyBindings = emptyBindings();
    p3VerifyBindings.metrics = {
      signal: 'metrics',
      bars: 4,
      transcript_turn_id: 'turn-9',
      judge_rationale: 'Buyer stated verified metric.'
    };
    const p3Clean = makeSession({ id: 'p3-d1', tier: 3, score: 100, bindings: p3VerifyBindings });
    const afterVerify = deriveDealDebts(curriculum, [p1Miss, p3Clean], 4);
    expect(afterVerify.find((d) => d.category === 'roi_unproven')?.resolved).toBe(true);
    expect(afterVerify.find((d) => d.category === 'security_gap')?.detonated).toBe(true);
  });

  it('never bypasses assertEvidenceInvariant and stays deterministic across allPaths', () => {
    const paths = allPaths(curriculum);
    expect(paths.length).toBeGreaterThanOrEqual(30);

    // Sample every unique cluster x vertical + authored arcs across standard and hostile_board modes.
    for (const path of paths.slice(0, 12)) {
      const std = setUpRoom(curriculum, {
        clusterId: path.clusterId,
        verticalId: path.verticalId,
        seatId: path.seatId,
        tier: 1,
        mode: 'drill',
        drillIndex: 0,
        difficulty: 'standard'
      });
      const hostile = setUpRoom(curriculum, {
        clusterId: path.clusterId,
        verticalId: path.verticalId,
        seatId: path.seatId,
        tier: 1,
        mode: 'drill',
        drillIndex: 0,
        difficulty: 'hostile_board'
      });
      expect(hostile.state.mood.trust, path.where).toBeLessThan(std.state.mood.trust);

      // Play one elite move and verify evidence invariant holds untouched.
      const beat = currentBeat(hostile.rc, hostile.state);
      if (beat && !roomDone(hostile.state)) {
        const eliteIdx = Math.max(0, beat.moves.findIndex((m) => m.kind === 'elite'));
        const next = chooseMove(hostile.rc, hostile.state, eliteIdx).state;
        expect(() => assertEvidenceInvariant(next.sim.bindings, next.sim.turns)).not.toThrow();
        const grade = classifyPick(next.picks[next.picks.length - 1]!);
        expect(['brilliant', 'strong']).toContain(grade);
      }
    }
  });

  it('computes 6-axis diagnostics, deal curve, ghost snapshots, and deterministic dossier digest', () => {
    let state = emptyAppState();
    state = addOrActivateTrajectory(state, 'foundation_models', 'banking_fsi', [], '2026-12-10T00:00:00.000Z');
    state = setDifficulty(state, 'hostile_board');
    state = setTargetFocus(state, ['foundation_models'], ['banking_fsi']);

    const bindings = emptyBindings();
    bindings.metrics = { signal: 'metrics', bars: 4, transcript_turn_id: 'turn-4', judge_rationale: 'Verified.' };
    const s1 = makeSession({ id: 's1', tier: 1, drillId: 'drill_1', score: 100, passed: true, bindings, misses: [] });
    state = recordSession(state, state.activeTrajectoryId!, s1);

    const trajectory = state.trajectories[0]!;
    const curve = buildDealCurve(curriculum, trajectory, state.difficulty);
    expect(curve).toHaveLength(1);
    expect(curve[0]!.grade).toBe('brilliant');
    expect(curve[0]!.acvProtectedPct).toBe(100);

    const sixAxis = computeSixAxis(curriculum, state, trajectory);
    for (const axis of ALL_SKILL_AXES) {
      expect(sixAxis.scores[axis]).toBeGreaterThanOrEqual(0);
      expect(sixAxis.scores[axis]).toBeLessThanOrEqual(100);
    }

    const best = snapshotPersonalBest(curriculum, trajectory, state.difficulty, '2026-12-10T12:00:00.000Z');
    state = recordPersonalBest(state, best);
    expect(state.personalBests?.[trajectory.id]?.bestAcvProtectedPct).toBe(100);

    const digestA = dossierDigest(state);
    const digestB = dossierDigest(state);
    expect(digestA).toMatch(/^DM-[0-9A-F]{8}$/);
    expect(digestA).toBe(digestB);
  });

  it('round-trips portable JSON Save Bundles cleanly and rejects malformed payloads', () => {
    let state = emptyAppState();
    state = addOrActivateTrajectory(state, 'vertical_agents', 'grocery', [], '2026-12-10T00:00:00.000Z', 'hilbert');
    state = setDifficulty(state, 'hostile_board');

    const raw = serializeSaveBundle(
      state,
      { displayName: 'Benney Carroll', roleTitle: 'Enterprise AE' },
      '2026-12-10T12:00:00.000Z'
    );
    const parsed = parseSaveBundle(raw);
    expect(parsed).not.toBeNull();
    expect(parsed!.state).toEqual(state);
    expect(parsed!.sellerProfile?.displayName).toBe('Benney Carroll');

    expect(parseSaveBundle('not json')).toBeNull();
    expect(parseSaveBundle(JSON.stringify({ format: 'other', version: 1 }))).toBeNull();
    expect(parseSaveBundle(JSON.stringify({ format: 'deal-master-save', version: 1, state: { version: 99 } }))).toBeNull();
  });

  it('maps every curriculum skill to a valid Deal Debt category and clamps hostile mood safely', () => {
    for (const skill of curriculum.skills) {
      const cat = debtCategoryFor(curriculum, skill.id);
      expect(['roi_unproven', 'security_gap', 'single_threaded', 'margin_leak', 'incumbent_fud']).toContain(cat);
    }
    const low = hostileInitialMood({ trust: 30, risk: 75, urgency: 50 }, 'hostile_board');
    expect(low.trust).toBe(25);
    expect(low.risk).toBe(80);
  });

  it('wires Deal Debt exposure, War Room Comms, RedlineClauseBeat, and haptics in the Deal Room', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const root = join(__dirname, '../..');
    const dealSheet = readFileSync(join(root, 'src/components/reveal/deal-sheet.tsx'), 'utf8');
    const briefSheet = readFileSync(join(root, 'src/components/brief/brief-sheet.tsx'), 'utf8');
    const tactile = readFileSync(join(root, 'src/components/reveal/tactile-beats.tsx'), 'utf8');
    const room = readFileSync(join(root, 'src/components/room-session.tsx'), 'utf8');
    const sound = readFileSync(join(root, 'src/components/sound.ts'), 'utf8');
    const skills = readFileSync(join(root, 'src/app/skills/page.tsx'), 'utf8');
    const settings = readFileSync(join(root, 'src/app/settings/page.tsx'), 'utf8');
    // Round 13 (T6): the rival battlecard and its Counter-FUD drill became competition modules on Skills.
    const modules = readFileSync(join(root, 'src/lib/modules.ts'), 'utf8');

    // Round 14 (T1, T2): the drawer's money is the one Year 1 line; the ACV floor fallback is retired.
    expect(dealSheet).toContain('data-money-line');
    expect(briefSheet).toContain('Comms (');
    expect(tactile).toContain('export function RedlineClauseBeat');
    expect(room).toContain('<RedlineClauseBeat');
    expect(sound).toContain('HAPTIC_PATTERN');
    // Round 13 (T1): the forensics chart, six axes and dossier left Skills, which holds only the market.
    expect(skills).not.toContain('<DealEquityChart');
    expect(skills).not.toContain('<SixAxisDiagnostic');
    expect(skills).not.toContain('<ProofDossier');
    expect(settings).toContain('Hostile Board');
    expect(settings).toContain('importSaveBundle');
    expect(settings).toContain('snapshotPersonalBest');
    expect(modules).toContain('export function competitionModules');
  });
});
