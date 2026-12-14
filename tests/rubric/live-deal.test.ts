import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { allPaths } from '../../src/lib/paths';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, firstPickScore, posture, roomDone, setUpRoom, type MoveKind } from '../../src/lib/deal-room';
import { forecastFor } from '../../src/lib/forecast';
import { gradeSession } from '../../src/lib/grader';
import { addOrActivateTrajectory, emptyAppState, type AppState, recordSession, type SessionRecord, type Trajectory } from '../../src/lib/store';

function createTrajectory(clusterId: Trajectory['clusterId'], verticalId: Trajectory['verticalId']): Trajectory {
  return addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []).trajectories[0]!;
}

/**
 * The Live deal gate (Benney, 2026-11-29). Every move stands, the buyer's posture shows after
 * every pick, the feedback says what the buyer heard, and the forecast moves only on buyer proof.
 */
const curriculum = loadCurriculum();
const wordCount = (text: string) => text.trim().split(/\s+/).length;

describe('live deal: what the buyer heard', () => {
  it('gives every skill a heard line for each move it can offer, short and never reused', () => {
    const seen = new Map<string, string>();
    for (const skill of curriculum.skills) {
      const lines = [skill.heard.elite, skill.heard.weak, skill.heard.trap];
      if (skill.talk_track.settle) lines.push(skill.heard.settle ?? '');
      if (skill.talk_track.assume) lines.push(skill.heard.assume ?? '');
      for (const line of lines) {
        expect(line, skill.id).toBeTruthy();
        expect(wordCount(line), `${skill.id}: "${line}"`).toBeLessThanOrEqual(12);
        expect(/!|—/.test(line), `${skill.id}: "${line}"`).toBe(false);
        expect(seen.get(line), `"${line}" is reused`).toBeUndefined();
        seen.set(line, skill.id);
      }
    }
    for (const line of Object.values(curriculum.room.objection_heard)) expect(seen.has(line)).toBe(false);
  });

  it('shows a heard line and a posture after every generated move on every path', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const { rc, state } = setUpRoom(curriculum, { clusterId, verticalId, tier: 1, mode: 'drill', drillIndex: 0 });
        if (rc.arc) continue;
        let rs = state;
        const kinds: MoveKind[] = ['weak', 'elite', 'trap'];
        for (let step = 0; step < 40 && !roomDone(rs); step += 1) {
          const beat = currentBeat(rc, rs)!;
          const want = kinds[step % kinds.length]!;
          const { state: next, outcome } = chooseMove(rc, rs, Math.max(0, beat.moves.findIndex((move) => move.kind === want)));
          expect(outcome.heard?.thought, `${clusterId} x ${verticalId} ${beat.id}`).toBeTruthy();
          expect(outcome.heard?.by).toBeTruthy();
          expect(outcome.posture).toBe(posture(next.mood, next.walkedOut));
          rs = next;
        }
      }
    }
  });
});

describe('live deal: 35 words before a tap', () => {
  it('keeps every move and every buyer line on every path under 35 words', () => {
    for (const { clusterId, verticalId, seatId } of allPaths(curriculum)) {
      {
        for (const tier of TIERS) {
          for (const drillIndex of [0, 1, 2]) {
            const { rc, state } = setUpRoom(curriculum, { clusterId, verticalId, seatId, tier, mode: 'drill', drillIndex });
            let rs = state;
            for (let step = 0; step < 40 && !roomDone(rs); step += 1) {
              const beat = currentBeat(rc, rs)!;
              for (const move of beat.moves) expect(wordCount(move.text), move.text).toBeLessThanOrEqual(35);
              rs = chooseMove(rc, rs, beat.moves.findIndex((move) => move.kind === 'elite')).state;
            }
            for (const turn of rs.sim.turns) expect(wordCount(turn.content), turn.content).toBeLessThanOrEqual(35);
          }
        }
      }
    }
  });
});

describe('live deal: forecast', () => {
  function playPath(trajectory: Trajectory, kind: MoveKind, meetings = 12): Trajectory {
    let state: AppState = { ...emptyAppState(), trajectories: [trajectory], activeTrajectoryId: trajectory.id };
    for (const tier of TIERS) {
      for (const drillIndex of [0, 1, 2]) {
        if ((tier - 1) * 3 + drillIndex >= meetings) continue;
        const { rc, state: start } = setUpRoom(curriculum, { clusterId: trajectory.clusterId, verticalId: trajectory.verticalId, tier, mode: 'drill', drillIndex });
        let rs = start;
        for (let step = 0; step < 40 && !roomDone(rs); step += 1) {
          const beat = currentBeat(rc, rs)!;
          rs = chooseMove(rc, rs, beat.moves.findIndex((move) => move.kind === kind)).state;
        }
        const grade = gradeSession(curriculum.rubrics[tier], rs.sim, { firstPick: firstPickScore(rs), walkedOut: rs.walkedOut });
        const record: SessionRecord = {
          id: `${tier}-${drillIndex}`,
          tier,
          mode: 'drill',
          drillId: curriculum.rubrics[tier].drills[drillIndex]!.id,
          score: grade.score,
          passed: grade.passed,
          autoFailIds: [],
          bindings: rs.sim.bindings,
          transcript: rs.sim.turns,
          createdAt: new Date(0).toISOString()
        };
        state = recordSession(state, trajectory.id, record);
      }
    }
    return state.trajectories[0]!;
  }

  // Round 14, T5: five buying stages. A clean path proves all eight signals and waits in Procurement for the final review.
  it('starts in Discovery, reaches Procurement on a clean path, and stays in Discovery on a weak one', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const fresh = createTrajectory(clusterId, verticalId);
        expect(forecastFor(curriculum, fresh).stage).toBe(0);
        expect(forecastFor(curriculum, playPath(fresh, 'elite')).stage, `${clusterId} x ${verticalId}`).toBe(3);
        expect(forecastFor(curriculum, playPath(fresh, 'weak')).stage, `${clusterId} x ${verticalId}`).toBe(0);
      }
    }
  });

  // Round 12, T2: the stage moves on named exit criteria. Two clean meetings (Metrics, Economic buyer, Criteria, Process in
  // the buyer's words) reach Best case on every composed path, where a share of 22 slots kept it at Pipeline all pillar 1.
  // An authored arc proves in its own order, so it gets until meeting 6 (Agentic Harness x Banking: Best case at 5).
  // Round 14, T5: two clean meetings reach Business case on a composed path (Validation on Metrics and the Economic buyer,
  // Business case on Criteria and Process); an authored arc reaches Validation at least by meeting 6.
  it('reaches Business case after two clean meetings (an authored arc Validation by six) and names what is still needed', () => {
    const arcs = new Set(fs.readdirSync(path.join(__dirname, '..', '..', 'curriculum', 'arcs')).filter((file) => file.split('__').length === 2).map((file) => file.replace('.json', '')));
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const one = forecastFor(curriculum, playPath(createTrajectory(clusterId, verticalId), 'elite', 1));
        // Meeting 1 wins a number and who signs: Validation on a composed path.
        if (!arcs.has(`${clusterId}__${verticalId}`)) expect(one.stage, `${clusterId} x ${verticalId}`).toBe(1);
        expect(one.needs.length, `${clusterId} x ${verticalId}`).toBeGreaterThan(0);
        const by = arcs.has(`${clusterId}__${verticalId}`) ? 6 : 2;
        const reached = forecastFor(curriculum, playPath(createTrajectory(clusterId, verticalId), 'elite', by));
        expect(reached.stage, `${clusterId} x ${verticalId}`).toBeGreaterThanOrEqual(arcs.has(`${clusterId}__${verticalId}`) ? 1 : 2);
        expect(reached.slots).toBe(8);
      }
    }
  });

  it('closes the deal only after the final review is passed', () => {
    const played = { ...createTrajectory('agentic_harness', 'banking_fsi'), finalReview: { passed: true, bestScore: 90 } };
    expect(forecastFor(curriculum, played).label).toBe('Closed won');
  });
});
