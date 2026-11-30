import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { trajectoryId } from '../../src/lib/composer';
import { readFileSync } from 'node:fs';
import { beatHref, courseProgress, drillGlyph, nextHref, pathFor, progressBeat, roomRoute } from '../../src/lib/path';
import { finalReviewQuestions, FINAL_REVIEW_SIZE } from '../../src/lib/review';
import { addOrActivateTrajectory, completePillar, drillKey, emptyAppState, resetTrajectory, skipBriefing, tierUnlocked, type AppState } from '../../src/lib/store';

/**
 * Benney's rule: no end-of-pillar session that replays the drills. A pillar is three drills and a
 * one-screen recap, then the next pillar. One bigger review closes the course.
 */
const curriculum = loadCurriculum();

function withAllDrillsPassed(state: AppState, id: string): AppState {
  const drills = Object.fromEntries(TIERS.flatMap((tier) => ['d1', 'd2', 'd3'].map((drill) => [drillKey(tier, drill), { passed: true, bestScore: 90, credited: false }])));
  return { ...state, trajectories: state.trajectories.map((trajectory) => (trajectory.id === id ? { ...trajectory, drills } : trajectory)) };
}

describe('pillar path without a replay', () => {
  it('never links to the old boss fight on any trajectory, and ends every pillar with a recap', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const id = trajectoryId(clusterId, verticalId);
        let state = withAllDrillsPassed(addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []), id);
        for (const tier of TIERS) state = completePillar(state, id, tier);
        const trajectory = state.trajectories[0]!;
        for (const { tier, nodes } of pathFor(curriculum, state, trajectory)) {
          const where = `${id} tier ${tier}`;
          expect(nodes.some((node) => node.href.includes('/boss')), where).toBe(false);
          const ends = nodes.slice(-(tier === 4 ? 2 : 1)).map((node) => node.kind);
          expect(ends, where).toEqual(tier === 4 ? ['recap', 'review'] : ['recap']);
          expect(nodes.filter((node) => node.kind === 'drill')).toHaveLength(3);
        }
      }
    }
  });

  it('forwards the retired boss route to the pillar recap instead of playing it', () => {
    for (const tier of TIERS) {
      expect(roomRoute(tier, 'boss')).toEqual({ kind: 'redirect', href: `/recap/${tier}` });
      expect(roomRoute(tier, 'drill-2')).toEqual({ kind: 'drill', drillIndex: 1 });
    }
    expect(roomRoute(5, 'drill-1')).toBeNull();
    expect(roomRoute(1, 'drill-4')).toBeNull();
  });

  it('opens the next pillar as soon as the drills pass and the recap is seen, with no extra session', () => {
    const id = 'agentic_harness__banking_fsi';
    const start = addOrActivateTrajectory(emptyAppState(), 'agentic_harness', 'banking_fsi', []);
    expect(tierUnlocked(completePillar(start, id, 1).trajectories[0]!, 2)).toBe(false);
    const done = completePillar(withAllDrillsPassed(start, id), id, 1).trajectories[0]!;
    expect(tierUnlocked(done, 2)).toBe(true);
    expect(done.boss['1']).toEqual({ passed: true, bestScore: 90 });
  });
});

describe('final review', () => {
  it('asks eight questions across all four pillars on every trajectory', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const state = addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []);
        const questions = finalReviewQuestions(curriculum, state.trajectories[0]!);
        expect(questions, `${clusterId} x ${verticalId}`).toHaveLength(FINAL_REVIEW_SIZE);
        expect(new Set(questions.map((question) => question.id)).size).toBe(FINAL_REVIEW_SIZE);
      }
    }
  });

  it('uses new situations on an authored arc, never a drill line', () => {
    const arc = curriculum.arcs.agentic_harness__banking_fsi!;
    const drillLines = new Set(arc.pillars.flatMap((pillar) => pillar.drills.flatMap((drill) => drill.beats.map((beat) => beat.line))));
    const state = addOrActivateTrajectory(emptyAppState(), 'agentic_harness', 'banking_fsi', []);
    const questions = finalReviewQuestions(curriculum, state.trajectories[0]!);
    expect(questions.every((question) => !drillLines.has(question.prompt))).toBe(true);
    expect(new Set(questions.map((question) => question.kicker)).size).toBe(4);
  });
});

/**
 * Benney (2026-11-28): path nodes show sleek topic icons, not a generic play symbol. Icons come
 * from metadata (scene, drill, then skill glyph), so every module on every trajectory gets one.
 */
describe('topic icons and progression anchoring on the path', () => {
  it('gives every node a topic icon, distinct within a pillar, on every trajectory', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const state = addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []);
        for (const { tier, nodes } of pathFor(curriculum, state, state.trajectories[0]!)) {
          const glyphs = nodes.map((node) => node.glyph);
          expect(glyphs.every(Boolean), `${clusterId}__${verticalId} tier ${tier}`).toBe(true);
          expect(new Set(glyphs).size, `${clusterId}__${verticalId} tier ${tier}: ${glyphs.join(', ')}`).toBe(glyphs.length);
        }
      }
    }
  });

  it('falls back to a skill glyph, so a new drill with no icon of its own still gets one', () => {
    for (const skill of curriculum.skills) expect(skill.glyph, skill.id).toBeTruthy();
    const bare = { ...curriculum, arcs: {}, rubrics: { ...curriculum.rubrics, 1: { ...curriculum.rubrics[1], drills: curriculum.rubrics[1].drills.map(({ glyph: _glyph, ...drill }) => drill) } } };
    const lead = (index: number) => curriculum.skills.find((skill) => skill.signal === curriculum.rubrics[1].drills[index]!.target_signals[0])!.glyph;
    for (const index of [0, 1, 2]) expect(drillGlyph(bare, { clusterId: 'compute_infra', verticalId: 'insurance' }, 1, index)).toBe(lead(index));
  });

  it('marks exactly one step as up next and counts course progress', () => {
    const state = addOrActivateTrajectory(emptyAppState(), 'agentic_harness', 'banking_fsi', []);
    const pillars = pathFor(curriculum, state, state.trajectories[0]!);
    expect(pillars.flatMap((pillar) => pillar.nodes).filter((node) => node.state === 'current')).toHaveLength(1);
    expect(courseProgress(pillars)).toMatchObject({ done: 0, pillar: 1 });
  });
});

/**
 * Benney (2026-11-30, onboarding audit): one clean flow from setup into the course. "Start my path"
 * opens the first step itself, finishing or skipping the briefing goes straight on, the path names
 * one next step and locks the steps after it, and a reset clears what the learner thinks it clears.
 */
describe('one clean flow into the first drill', () => {
  const every = CLUSTER_IDS.flatMap((clusterId) => VERTICAL_IDS.map((verticalId) => ({ clusterId, verticalId, id: trajectoryId(clusterId, verticalId) })));

  it('opens the briefing first on every new path, then the next step after it is done or skipped', () => {
    for (const { clusterId, verticalId, id } of every) {
      const fresh = addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []);
      expect(nextHref(curriculum, fresh), id).toBe('/briefing');
      const afterBriefing = curriculum.arcs[id] ? '/concept/1' : '/room/1/drill-1';
      expect(nextHref(curriculum, { ...fresh, lessonsDone: [clusterId] }), id).toBe(afterBriefing);
      const skipped = skipBriefing(fresh, clusterId);
      expect(nextHref(curriculum, skipped), id).toBe(afterBriefing);
      // A skipped briefing stays open to play later, but is never the step up next.
      const briefing = pathFor(curriculum, skipped, skipped.trajectories[0]!)[0]!.nodes[0]!;
      expect(briefing).toMatchObject({ key: 'briefing', state: 'open' });
    }
  });

  it('marks one step up next and locks every step after it, on every path', () => {
    for (const { clusterId, verticalId, id } of every) {
      const state = addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []);
      const nodes = pathFor(curriculum, state, state.trajectories[0]!).flatMap((pillar) => pillar.nodes);
      const current = nodes.findIndex((node) => node.state === 'current');
      expect(current, id).toBe(0);
      expect(nodes.slice(1).every((node) => node.state === 'locked'), id).toBe(true);
      // Reviewer mode keeps every step open (a recap still waits for its drills).
      const reviewer = pathFor(curriculum, { ...state, reviewer: true }, state.trajectories[0]!).flatMap((pillar) => pillar.nodes);
      expect(reviewer.filter((node) => node.state === 'locked' && node.kind !== 'recap'), id).toHaveLength(0);
    }
  });

  it('never pulls the learner back to an earlier step left open: up next follows the furthest step done', () => {
    const id = 'foundation_models__banking_fsi';
    const start = addOrActivateTrajectory(emptyAppState(), 'foundation_models', 'banking_fsi', []);
    const state: AppState = {
      ...start,
      trajectories: start.trajectories.map((trajectory) => ({ ...trajectory, drills: { [drillKey(1, 'd1')]: { passed: true, bestScore: 100, credited: false } } }))
    };
    expect(nextHref(curriculum, state), id).toBe('/room/1/drill-2');
  });

  it('resets a path fully: drills, final review, concept cards, missed moves and an unshared briefing', () => {
    const id = 'agentic_harness__banking_fsi';
    let state = addOrActivateTrajectory(emptyAppState(), 'agentic_harness', 'banking_fsi', []);
    state = withAllDrillsPassed(state, id);
    state = {
      ...state,
      lessonsDone: ['agentic_harness'],
      conceptsDone: [`${id}:1`],
      sharpen: [{ trajectoryId: id, beatId: 'b', skillId: 's', due: '2026-11-30', reviews: 0 }],
      trajectories: state.trajectories.map((trajectory) => ({ ...trajectory, finalReview: { passed: true, bestScore: 90 } }))
    };
    const reset = resetTrajectory(state, id);
    expect(reset.trajectories[0]!.finalReview).toBeUndefined();
    expect(reset.trajectories[0]!.drills).toEqual({});
    expect(reset.conceptsDone).toEqual([]);
    expect(reset.sharpen).toEqual([]);
    expect(reset.lessonsDone).toEqual([]);
    expect(nextHref(curriculum, reset)).toBe('/briefing');
    // A briefing shared with another path in the same market stays done.
    const shared = addOrActivateTrajectory({ ...state, activeTrajectoryId: id }, 'agentic_harness', 'insurance', []);
    expect(resetTrajectory(shared, id).lessonsDone).toEqual(['agentic_harness']);
  });
});

/**
 * Benney (2026-11-30): progress must be visible from the start, with "an instant dopamine hit"
 * between the work and the sense of progression. Setup opens the path, and every finished step
 * returns to it with a beat: the step fills, the course bar moves, the next step lights up.
 */
describe('progress beat after every step', () => {
  it('plays a beat for the briefing, then for drill 1, on every path', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const id = trajectoryId(clusterId, verticalId);
        const fresh = addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []);
        const briefed = { ...fresh, lessonsDone: [clusterId] };
        const beat = progressBeat(pathFor(curriculum, briefed, briefed.trajectories[0]!), '/briefing');
        expect(beat, id).toMatchObject({ tier: 1, before: 0, after: 1, node: { key: 'briefing', state: 'done' } });
        expect(beat!.next?.href, id).toBe(curriculum.arcs[id] ? '/concept/1' : '/room/1/drill-1');
        // A link for a step that is not done (stale or hand-typed) plays nothing.
        expect(progressBeat(pathFor(curriculum, fresh, fresh.trajectories[0]!), '/briefing'), id).toBeNull();
        const drilled: AppState = {
          ...briefed,
          conceptsDone: [`${id}:1`],
          trajectories: briefed.trajectories.map((trajectory) => ({ ...trajectory, drills: { [drillKey(1, 'd1')]: { passed: true, bestScore: 100, credited: false } } }))
        };
        const drillBeat = progressBeat(pathFor(curriculum, drilled, drilled.trajectories[0]!), '/room/1/drill-1');
        expect(drillBeat?.next?.href, id).toBe('/room/1/drill-2');
        expect(drillBeat!.after - drillBeat!.before, id).toBe(1);
      }
    }
  });

  it('routes setup to the path and every finished step through the beat', () => {
    expect(beatHref('/room/1/drill-1')).toBe('/path?done=%2Froom%2F1%2Fdrill-1');
    const read = (file: string) => readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8');
    expect(read('app/start/page.tsx')).toContain("router.push('/path')");
    expect(read('app/briefing/page.tsx')).toContain("beatHref('/briefing')");
    expect(read('app/concept/[tier]/concept-page.tsx')).toContain('beatHref(`/concept/${tier}`)');
    expect(read('app/recap/[tier]/recap-page.tsx')).toContain('beatHref(`/recap/${tier}`)');
    expect(read('components/room-session.tsx')).toContain('beatHref(`/room/${tier}/drill-${drillIndex + 1}`)');
  });
});
