import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PORTRAIT_MANIFEST } from '@/data/cast/cast-registry';
import {
  allocateAccountPod,
  computePodAlignment,
  deriveDelegationOptions,
  derivePreCallPlays
} from '@/lib/account-pod';
import { deriveBackchannelThread, proofChipsForBeat } from '@/lib/anti-quiz';
import { loadCurriculum } from '@/lib/curriculum/load';
import { setUpRoom } from '@/lib/deal-room';
import { allPaths } from '@/lib/paths';
import { assignRoomArchetypes, type CastSeat } from '@/lib/role-archetypes';
import {
  addOrActivateTrajectory,
  adjustPodAlignment,
  emptyAppState,
  setPodDelegatedAsset,
  setPodPreCallPlay
} from '@/lib/store';

const ROOT = join(__dirname, '../..');
const manifestIds = new Set(PORTRAIT_MANIFEST.map((m) => m.id));

describe('Account Pod (`SellerTeam`) system', () => {
  it('binds 3 distinct canonical PORTRAIT_MANIFEST teammates with zero portrait or first-name collisions against the Buying Committee on every path', () => {
    const curriculum = loadCurriculum();
    const paths = allPaths(curriculum);
    expect(paths.length).toBeGreaterThanOrEqual(6);

    for (const p of paths) {
      const setup = setUpRoom(curriculum, {
        clusterId: p.clusterId,
        verticalId: p.verticalId,
        seatId: p.seatId,
        tier: 1,
        mode: 'drill',
        drillIndex: 0
      });
      const scene = setup.rc.arc;
      const arcCast = scene?.arc.pillars.flatMap((pillar) => pillar.cast);
      const buyerSeats: CastSeat[] = scene
        ? Object.entries(scene.cast).map(([key, member]) => ({ key, name: member.name, role: member.role }))
        : setup.payload.personas.map((persona) => ({
            key: persona.role,
            name: persona.role,
            role: persona.role
          }));
      const accountSeed = `${p.clusterId}__${p.verticalId}`;
      const buyerAssigned = assignRoomArchetypes(buyerSeats, accountSeed);
      const buyerIds = new Set(
        Object.values(buyerAssigned)
          .map((b) => b.src?.match(/(cast-\d+)/)?.[1])
          .filter((id): id is string => Boolean(id))
      );
      const buyerNames = new Set(
        [
          ...Object.values(buyerAssigned).map((b) => b.firstName.toLowerCase()),
          ...(arcCast ?? []).map((c) => c.name.trim().split(/[ ,]/)[0]!.toLowerCase())
        ].filter(Boolean)
      );

      const pod = allocateAccountPod({
        accountSeed,
        buyerSeats,
        arcCast,
        tier: 2
      });

      expect(pod.ordered).toHaveLength(3);
      const podIds = new Set(pod.ordered.map((m) => m.portraitId));
      const podNames = new Set(pod.ordered.map((m) => m.shortName.toLowerCase()));
      expect(podIds.size).toBe(3);
      expect(podNames.size).toBe(3);

      for (const member of pod.ordered) {
        expect(manifestIds.has(member.portraitId), `${p.clusterId}/${p.verticalId}: ${member.portraitId}`).toBe(true);
        expect(buyerIds.has(member.portraitId), `portrait collision on ${p.clusterId}/${p.verticalId}`).toBe(false);
        expect(buyerNames.has(member.shortName.toLowerCase()), `name collision on ${p.clusterId}/${p.verticalId}: ${member.shortName}`).toBe(false);
      }
    }
  });

  it('derives Pre-Call Plays and Strategy Breakout Delegation Options that inject delegated target Proof Chips into the next drill', () => {
    const pod = allocateAccountPod({
      accountSeed: 'foundation_models__banking_fsi',
      buyerSeats: [{ key: 'CFO', name: 'CFO', role: 'CFO' }],
      tier: 2
    });
    const plays = derivePreCallPlays({
      signals: ['economic_buyer', 'paper_process'],
      dealValueLabel: 'A$1M ACV',
      tier: 2,
      seName: pod.members.se.shortName,
      rvpName: pod.members.rvp.shortName
    });
    expect(plays).toHaveLength(2);
    expect(plays[0].id).not.toBe(plays[1].id);
    expect(plays[0].preCallNote.length).toBeGreaterThan(20);

    const delegations = deriveDelegationOptions({
      nextSignals: ['paper_process', 'metrics'],
      dealValueLabel: 'A$1M ACV',
      tier: 2,
      nextDrillNumber: 3
    });
    expect(delegations).toHaveLength(2);

    const chips = proofChipsForBeat(
      {
        id: 'open-paper',
        kind: 'open',
        signal: 'paper_process',
        skillId: 'M5',
        moves: []
      },
      'seed-pod',
      { delegatedOption: delegations[0], playKeywords: plays[0].chipKeywords }
    );
    expect(chips).not.toBeNull();
    expect(chips).toHaveLength(4);
    const delegatedChip = chips!.find((c) => c.delegated);
    expect(delegatedChip).toBeDefined();
    expect(delegatedChip!.isTargetProof).toBe(true);
    expect(delegatedChip!.label).toBe(delegations[0].unlocksProofChip.label);
  });

  it('routes multi-person #call-backchannel coaching across named SE, RVP, and Deal Desk pod members', () => {
    const pod = allocateAccountPod({
      accountSeed: 'compute_infra__banking_fsi',
      buyerSeats: [{ key: 'CTO', name: 'CTO', role: 'CTO' }],
      tier: 3
    });

    const holdThread = deriveBackchannelThread({
      picks: [],
      beat: null,
      debts: [],
      signalStatuses: {
        metrics: 'verified',
        economic_buyer: 'pending',
        decision_criteria: 'pending',
        decision_process: 'pending',
        paper_process: 'pending',
        identify_pain: 'pending',
        champion: 'pending',
        competition: 'pending'
      },
      signalLabel: (s) => s,
      skillLabel: (s) => s,
      tier: 3,
      pushbackOutcome: 'held',
      pod
    });
    expect(holdThread.at(-1)?.senderRole).toBe('rvp');
    expect(holdThread.at(-1)?.senderTag).toBe('RVP');
    expect(holdThread.at(-1)?.senderName).toBe(pod.members.rvp.shortName);
    expect(holdThread.at(-1)?.senderAssignment?.src).toBe(pod.members.rvp.src);

    const legalThread = deriveBackchannelThread({
      picks: [],
      beat: {
        id: 'open-pp',
        kind: 'open',
        signal: 'paper_process',
        skillId: 'M5',
        moves: []
      },
      debts: [],
      signalStatuses: {
        metrics: 'pending',
        economic_buyer: 'pending',
        decision_criteria: 'pending',
        decision_process: 'pending',
        paper_process: 'pending',
        identify_pain: 'pending',
        champion: 'pending',
        competition: 'pending'
      },
      signalLabel: (s) => s,
      skillLabel: (s) => s,
      tier: 3,
      pod
    });
    expect(legalThread.at(-1)?.senderRole).toBe('deal_desk');
    expect(legalThread.at(-1)?.senderTag).toBe('Legal');
    expect(legalThread.at(-1)?.senderName).toBe(pod.members.deal_desk.shortName);
  });

  it('persists Pre-Call Plays, Delegated Breakout Assets, and Pod Alignment with strict trajectory isolation', () => {
    let state = addOrActivateTrajectory(emptyAppState(), 'compute_infra', 'banking_fsi', []);
    const firstId = state.activeTrajectoryId!;
    state = addOrActivateTrajectory(state, 'foundation_models', 'healthcare', []);
    const secondId = state.activeTrajectoryId!;

    state = setPodPreCallPlay(state, firstId, '1:0', 'play-commercial-t1');
    state = setPodDelegatedAsset(state, firstId, '1:1', 'del-vpc-t1-d2');
    state = adjustPodAlignment(state, firstId, 3);

    const first = state.trajectories.find((t) => t.id === firstId)!;
    const second = state.trajectories.find((t) => t.id === secondId)!;
    expect(first.pod?.selectedPlays?.['1:0']).toBe('play-commercial-t1');
    expect(first.pod?.delegatedAssets?.['1:1']).toBe('del-vpc-t1-d2');
    expect(second.pod).toBeUndefined();

    const alignment = computePodAlignment([], first.pod?.alignmentBonus ?? 0);
    expect(alignment.score).toBe(89);
    expect(alignment.label).toBe('High conviction');
  });

  it('one huddle replaces the briefing and the Strategy Room (Round 8, T2): the pod talks, one pick, walk in, no gauge', () => {
    const room = readFileSync(join(ROOT, 'src/components/room-session.tsx'), 'utf8');
    const backchannel = readFileSync(join(ROOT, 'src/components/reveal/backchannel-thread.tsx'), 'utf8');
    const huddle = readFileSync(join(ROOT, 'src/components/reveal/huddle.tsx'), 'utf8');

    expect(room).toContain('<Huddle');
    expect(room).toContain("type Phase = 'huddle' | 'room' | 'debrief';");
    // One stop before each meeting: the second brief and the alignment gauge are gone for good.
    for (const gone of ['<StrategyBreakout', '<DealPodCard', '<PreCallPlaySelector', '<PodAlignmentCard', 'Pod alignment', 'Enter meeting']) {
      expect(room).not.toContain(gone);
    }
    for (const file of ['strategy-breakout', 'pod-alignment-card', 'deal-pod-card', 'pre-call-play-selector']) {
      expect(existsSync(join(ROOT, `src/components/reveal/${file}.tsx`))).toBe(false);
    }
    // The pick is still the pod's: the opening play in meeting 1, the SE's asset after, and the asset still feeds the proof chip.
    expect(room).toContain('preCallPlays.map(');
    expect(room).toContain('delegationOptions.map(');
    expect(room).toContain('setPodDelegatedAsset(');
    expect(room).toContain('delegatedOption: activeDelegatedOption');
    // The room's light, the faces, ink selection, one action.
    expect(huddle).toContain('lit-set');
    expect(huddle).toContain('<RolePortrait');
    expect(huddle).toContain('role="radiogroup"');
    expect(huddle).not.toContain('bg-ink text-paper');
    expect(huddle.match(/btn-primary/g)?.length).toBe(1);
    expect(backchannel).toContain('<RolePortrait');
    expect(backchannel).toContain('is typing');

    for (const source of [room, backchannel, huddle]) {
      expect(source).not.toMatch(/framer-motion|setInterval|countdown|Hard stop/i);
    }
  });
});
