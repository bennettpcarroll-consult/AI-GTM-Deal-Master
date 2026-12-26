import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PORTRAIT_MANIFEST } from '@/data/cast/cast-registry';
import { allocateAccountPod } from '@/lib/account-pod';
import { prepOptions } from '@/lib/meeting-prep';
import { deriveBackchannelThread } from '@/lib/anti-quiz';
import { loadCurriculum } from '@/lib/curriculum/load';
import { setUpRoom } from '@/lib/deal-room';
import { allPaths } from '@/lib/paths';
import { assignRoomArchetypes, type CastSeat } from '@/lib/role-archetypes';
import {
  addOrActivateTrajectory,
  emptyAppState,
  setPodDelegatedAsset
} from '@/lib/store';
import { roomSource } from '../helpers/room';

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

  it('derives two pieces of prep that say what each one brings', () => {
    const { rc, state } = setUpRoom(loadCurriculum(), { clusterId: 'foundation_models', verticalId: 'banking_fsi', tier: 2, mode: 'drill', drillIndex: 2 });
    const options = prepOptions(rc, state.sim.targetSignals, 6, { sessions: [], yearOne: 'A$1M', rival: null, nameFor: (role) => role });
    expect(options).toHaveLength(2);
    expect(options[0].id).not.toBe(options[1].id);
    for (const option of options) expect(option.line.length).toBeGreaterThan(20);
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

  it('persists the huddle picks with strict trajectory isolation', () => {
    let state = addOrActivateTrajectory(emptyAppState(), 'compute_infra', 'banking_fsi', []);
    const firstId = state.activeTrajectoryId!;
    state = addOrActivateTrajectory(state, 'foundation_models', 'healthcare', []);
    const secondId = state.activeTrajectoryId!;

    state = setPodDelegatedAsset(state, firstId, '1:0', 'prep-1-money');
    state = setPodDelegatedAsset(state, firstId, '1:1', 'prep-2-risk');

    const first = state.trajectories.find((t) => t.id === firstId)!;
    const second = state.trajectories.find((t) => t.id === secondId)!;
    expect(first.pod?.delegatedAssets).toEqual({ '1:0': 'prep-1-money', '1:1': 'prep-2-risk' });
    expect(second.pod).toBeUndefined();
  });

  it('one huddle replaces the briefing and the Strategy Room (Round 8, T2): the pod talks, one pick, walk in, no gauge', () => {
    const room = roomSource();
    const backchannel = readFileSync(join(ROOT, 'src/components/reveal/backchannel-thread.tsx'), 'utf8');
    const huddle = readFileSync(join(ROOT, 'src/components/reveal/huddle.tsx'), 'utf8');

    expect(room).toContain('<Huddle');
    expect(room).toContain("phase: 'huddle' | 'room' | 'debrief';");
    // One stop before each meeting: the second brief and the alignment gauge are gone for good.
    for (const gone of ['<StrategyBreakout', '<DealPodCard', '<PreCallPlaySelector', '<PodAlignmentCard', 'Pod alignment', 'Enter meeting']) {
      expect(room).not.toContain(gone);
    }
    for (const file of ['strategy-breakout', 'pod-alignment-card', 'deal-pod-card', 'pre-call-play-selector']) {
      expect(existsSync(join(ROOT, `src/components/reveal/${file}.tsx`))).toBe(false);
    }
    // The pick is still the pod's (meeting-prep.ts, 2026-12-26): it is saved, and it opens the backchannel in the room.
    expect(room).toContain('prepOptions.map(');
    expect(room).toContain('setPodDelegatedAsset(');
    expect(room).toContain('prep: pickedPrep');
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
