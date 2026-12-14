import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRIEF_SECTIONS, briefFor, sectionProvenBy } from '../../src/lib/brief';
import { loadCompetition, seatsFor, seatVendor, seatVerticals } from '../../src/lib/competition';
import { trajectoryId } from '../../src/lib/composer';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { briefingSignals, loadFieldSignals, planForPath } from '../../src/lib/field-signals';
import { addOrActivateTrajectory, assignSeat, emptyAppState, recordSession, type SessionRecord, type Trajectory } from '../../src/lib/store';
import { finalReviewQuestions } from '../../src/lib/review';
import { competitionModules } from '../../src/lib/modules';
import { allPaths } from '../../src/lib/paths';
import { findArcBeat } from '../../src/lib/sharpen';
import { trajectoryLabel } from '../../src/lib/views';

/**
 * The company path end to end (Benney, 2026-11-30): category, then company, then industry; the company
 * shapes the path, the brief it earns, the field signals it sees and the Competition tab it opens on.
 */
const curriculum = loadCurriculum();
const competition = loadCompetition();
const signals = loadFieldSignals().signals;
const read = (file: string) => readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8');

describe('company path: onboarding and store', () => {
  it('asks category, then company, then industry, and starts the path as that company', () => {
    const start = read('app/start/page.tsx');
    expect(start).toMatch(/STEPS: Step\[\] = \['cluster', 'seat', 'vertical'\]/);
    // QA 2026-11-30 (B-010): a new path starts clean. Placement credit made a new company path open with Drill 1 ticked.
    expect(start).toContain('addOrActivateTrajectory(current, clusterId, verticalId, [], undefined, seatId)');
    expect(start).not.toContain('placementCreditKeys');
    expect(start).toContain('Main rival');
  });

  it('keeps a company path apart from the same account sold by another company', () => {
    let state = addOrActivateTrajectory(emptyAppState(), 'foundation_models', 'insurance', [], undefined, 'openai');
    state = addOrActivateTrajectory(state, 'foundation_models', 'insurance', [], undefined, 'mistral');
    expect(state.trajectories.map((t) => t.id)).toEqual([trajectoryId('foundation_models', 'insurance', 'openai'), trajectoryId('foundation_models', 'insurance', 'mistral')]);
    expect(state.seats?.foundation_models).toBe('mistral');
    expect(trajectoryLabel(state.trajectories[1]!)).toContain('Mistral');
    state = addOrActivateTrajectory(state, 'foundation_models', 'insurance', [], undefined, 'openai');
    expect(state.trajectories).toHaveLength(2);
    expect(state.activeTrajectoryId).toBe(trajectoryId('foundation_models', 'insurance', 'openai'));
  });

  it('gives a path made before the company pick its company in one tap, keeping its id and progress', () => {
    let state = addOrActivateTrajectory(emptyAppState(), 'data_context', 'healthcare', []);
    const id = state.activeTrajectoryId!;
    const session: SessionRecord = { id: 's1', tier: 1, mode: 'drill', drillId: 'd1', score: 90, passed: true, autoFailIds: [], bindings: {} as SessionRecord['bindings'], transcript: [], createdAt: '2026-01-01T00:00:00.000Z' };
    state = recordSession(state, id, session);
    state = assignSeat(state, id, 'snowflake');
    const moved = state.trajectories.find((t) => t.id === id)!;
    expect(moved.seatId).toBe('snowflake');
    expect(moved.sessions).toHaveLength(1);
    expect(assignSeat(state, id, 'databricks')).toBe(state);
  });

  it('joins the existing company path instead of making a twin when the pick clashes', () => {
    let state = addOrActivateTrajectory(emptyAppState(), 'data_context', 'healthcare', [], undefined, 'snowflake');
    const legacy = { ...state.trajectories[0]!, id: 'data_context__healthcare', seatId: undefined };
    state = { ...state, trajectories: [...state.trajectories, legacy], activeTrajectoryId: legacy.id };
    state = assignSeat(state, legacy.id, 'snowflake');
    expect(state.activeTrajectoryId).toBe(trajectoryId('data_context', 'healthcare', 'snowflake'));
    expect(state.trajectories.find((t) => t.id === legacy.id)).toBeDefined();
  });

  it('adopts a path played before the company pick when onboarding picks a company for the same account', () => {
    let state = addOrActivateTrajectory(emptyAppState(), 'compute_infra', 'banking_fsi', []);
    const id = state.activeTrajectoryId!;
    state = addOrActivateTrajectory(state, 'compute_infra', 'banking_fsi', [], undefined, 'aws');
    expect(state.trajectories).toHaveLength(1);
    expect(state.activeTrajectoryId).toBe(id);
    expect(state.trajectories[0]!.seatId).toBe('aws');
  });
});

describe('company path: authored arc', () => {
  it('keeps the authored arc for review and reps when the account is played as a company', () => {
    const state = addOrActivateTrajectory(emptyAppState(), 'agentic_harness', 'banking_fsi', [], undefined, 'langchain');
    const trajectory = state.trajectories[0]!;
    expect(trajectory.id).toBe('agentic_harness__banking_fsi__langchain');
    const arc = curriculum.arcs.agentic_harness__banking_fsi!;
    const beat = arc.pillars[0]!.drills[0]!.beats[0]!;
    expect(findArcBeat(curriculum, trajectory.id, beat.id)?.beat.id).toBe(beat.id);
    const capstone = new Set(arc.pillars.flatMap((pillar) => pillar.capstone.beats.map((candidate) => candidate.id)));
    expect(finalReviewQuestions(curriculum, trajectory).some((question) => [...capstone].some((id) => question.id.includes(id)))).toBe(true);
  });
});

describe('company path: brief', () => {
  it('opens the whole brief from day one, stamps a section proven per finished pillar and completes on the final review', () => {
    let state = addOrActivateTrajectory(emptyAppState(), 'vertical_agents', 'law_firms', [], undefined, 'harvey');
    const trajectory = state.trajectories[0]!;
    const fresh = briefFor(curriculum, trajectory, competition)!;
    expect(fresh.proven).toBe(0);
    expect(fresh.rivals.every((card) => card.counter && card.ask)).toBe(true);
    expect(fresh.complete).toBe(false);
    const passed = { ...trajectory, boss: { '1': { passed: true, bestScore: 90 }, '2': { passed: true, bestScore: 90 } } };
    expect(briefFor(curriculum, passed, competition)!.proven).toBe(2);
    expect(briefFor(curriculum, { ...passed, finalReview: { passed: true, bestScore: 90 } } as typeof passed, competition)!.complete).toBe(true);
    state = addOrActivateTrajectory(state, 'vertical_agents', 'law_firms', []);
    expect(briefFor(curriculum, state.trajectories[1]!, competition)).toBeNull();
  });

  it('names the section each pillar recap proves, one per pillar, each where it is read (Pitch, or Skills for rivals since Round 13)', () => {
    expect(TIERS.map((tier) => sectionProvenBy(tier)?.id)).toEqual(['win', 'counters', 'proof', 'questions']);
    expect(BRIEF_SECTIONS.map((section) => section.tab)).toEqual(['pitch', 'skills', 'pitch', 'skills']);
  });

  it('builds a brief for every company in every layer, its main rival first among the counters', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        const state = addOrActivateTrajectory(emptyAppState(), clusterId, VERTICAL_IDS[0], [], undefined, seat.id);
        const brief = briefFor(curriculum, state.trajectories[0]!, competition)!;
        expect(brief.seat.value, seat.id).toBeTruthy();
        expect(brief.rivals[0]?.rival.id, seat.id).toBe(brief.rival?.id);
      }
    }
  });
});

describe('company path: field signals and Competition follow the company', () => {
  it('leads the briefing with the company’s own customer proof from this industry where it has any', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        const vendor = seatVendor(clusterId, seat.id, competition);
        for (const verticalId of seatVerticals(seat)) {
          const own = signals.some((signal) => signal.cluster === clusterId && signal.vendor === vendor && signal.vertical === verticalId);
          expect(briefingSignals(signals, clusterId, verticalId, vendor)[0]?.vendor, `${seat.id} x ${verticalId}`).toBe(own ? vendor : undefined);
        }
      }
    }
  });

  it('shows only the company’s own proof on every company path, never a rival’s, and never repeats a card', () => {
    // QA 2026-11-30 (A-010 to A-015, B-008): rival wins on a seller's own field-signal and briefing cards read as theirs
    // to quote. Every seat in every industry it can play: the briefing and all twelve drill cards are its own, or hidden.
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        const vendor = seatVendor(clusterId, seat.id, competition);
        for (const verticalId of seatVerticals(seat)) {
          const plan = planForPath(signals, curriculum, { clusterId, verticalId, seatVendor: vendor });
          const cards = [...plan.briefing, ...Object.values(plan.drills).filter(Boolean)];
          const where = `${seat.name} x ${verticalId}`;
          for (const card of cards) expect(card!.vendor, `${where}: "${card!.headline}"`).toBe(vendor);
          // QA 2026-12-01 (R2/A-205): a company's proof from another industry is not proof this buyer accepts.
          for (const card of cards) expect(card!.vertical, `${where}: "${card!.headline}" is from another industry`).toBe(verticalId);
          const ids = cards.map((card) => card!.id);
          expect(new Set(ids).size, `${where}: a card repeats`).toBe(ids.length);
        }
      }
    }
  });

  // Round 13 (T6): Competition is the Skills competition shelf, one module per rival of the path's company.
  it('locks Competition to the path’s company and puts the deal’s rival first', () => {
    for (const path of allPaths(curriculum).filter((candidate) => candidate.seatId)) {
      const trajectory = { id: path.where, clusterId: path.clusterId, verticalId: path.verticalId, seatId: path.seatId, createdAt: '', sessions: [], drills: {}, boss: {} } as unknown as Trajectory;
      const brief = briefFor(curriculum, trajectory, competition)!;
      const modules = competitionModules(curriculum, trajectory);
      expect(modules[0]?.inDeal, path.where).toBe(true);
      expect(modules[0]?.id, path.where).toContain(`:${brief.seat.id}:${brief.rivals[0]!.rival.id}`);
    }
    expect(read('app/skills/page.tsx')).toContain('data-in-deal');
  });
});
