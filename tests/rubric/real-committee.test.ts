import { describe, expect, it } from 'vitest';
import { discountBand, squeezeFor } from '../../src/lib/anti-quiz';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS } from '../../src/lib/curriculum/schema';
import { dealEconomics } from '../../src/lib/deal-economics';
import { chooseMove, committeeSeats, currentBeat, meetingSpeakers, roomDone, setUpRoom } from '../../src/lib/deal-room';
import { allPaths, type PathKey } from '../../src/lib/paths';
import type { Trajectory } from '../../src/lib/store';

/**
 * The buying committee is made of people (rigor audit 2026-12-21, wave 6). Each objection belongs to someone and has its
 * own answers; no stock set stands in. A price squeeze comes at most once a pillar, in words the deal hears once.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const words = (text: string) => text.trim().split(/\s+/).length;
const deal = (path: PathKey, sessions: Trajectory['sessions'] = []): Trajectory => ({ id: path.where, clusterId: path.clusterId, verticalId: path.verticalId, ...(path.seatId ? { seatId: path.seatId } : {}), createdAt: '2026-12-22T00:00:00.000Z', sessions, drills: {}, boss: {} });

describe('real committee: every objection is somebody’s, with its own answers', () => {
  const accounts = Object.values(curriculum.scenarios).filter((scenario) => scenario.deal.objection_answers.length > 0).map((scenario) => ({ id: scenario.id, lines: scenario.deal.signature_objections, answers: scenario.deal.objection_answers }));
  const layers = CLUSTER_IDS.map((id) => ({ id: id as string, lines: curriculum.clusters[id].cluster_objections, answers: curriculum.clusters[id].objection_answers }));

  it('answers every objection, in order, from a person who sits on the committee', () => {
    for (const { id, lines, answers } of [...accounts, ...layers]) expect(answers.length, id).toBe(lines.length);
    for (const scenario of Object.values(curriculum.scenarios)) {
      const roles = scenario.deal.buying_committee.map((member) => member.role);
      for (const answer of scenario.deal.objection_answers) expect(roles, scenario.id).toContain(answer.by);
      if (roles.length && scenario.deal.objection_answers.length) expect(new Set(scenario.deal.objection_answers.map((answer) => answer.by)).size, `${scenario.id}: more than one voice`).toBeGreaterThan(1);
    }
  });

  it('never shares a move, a reply or a lesson between two objections', () => {
    const seen = new Map<string, string>();
    for (const { id, answers } of [...accounts, ...layers]) {
      for (const answer of answers) {
        for (const line of [...Object.values(answer.moves), ...Object.values(answer.replies), ...Object.values(answer.heard), answer.why]) {
          expect(seen.get(line), `${id}: "${line}"`).toBeUndefined();
          seen.set(line, id);
        }
      }
    }
  });

  it('gives nothing away by form: lengths stay close, no lone question, and no length rule finds the answer', () => {
    const ranks = [0, 0, 0];
    for (const { id, answers } of [...accounts, ...layers]) {
      for (const { moves, heard } of answers) {
        const lengths = Object.values(moves).map((move) => move.length);
        expect(Math.max(...lengths) / Math.min(...lengths), `${id}: "${moves.elite}"`).toBeLessThanOrEqual(2);
        if (moves.elite.includes('?')) expect(/\?/.test(moves.weak + moves.trap), `${id}: "${moves.elite}" is the only question`).toBe(true);
        for (const line of Object.values(heard)) expect(words(line), `${id}: "${line}"`).toBeLessThanOrEqual(12);
        ranks[[moves.weak, moves.trap].filter((move) => move.length < moves.elite.length).length]! += 1;
      }
    }
    const total = ranks.reduce((sum, count) => sum + count, 0);
    for (const count of ranks) expect(count / total).toBeLessThanOrEqual(0.45);
  });

  it('is raised in the room by the person it belongs to', () => {
    for (const path of paths) {
      const { rc, state } = setUpRoom(curriculum, { ...path, tier: 2, mode: 'drill', drillIndex: 0 });
      if (rc.arc) continue;
      for (const line of rc.objections) expect(rc.answers[line], `${path.where}: "${line}" has no answers of its own`).toBeDefined();
      if (rc.seat) continue;
      let rs = state;
      while (!roomDone(rs) && !rs.objection) rs = chooseMove(rc, rs, currentBeat(rc, rs)!.moves.findIndex((move) => move.kind === 'trap')).state;
      if (!rs.objection) continue;
      const own = rc.answers[rs.objection]!;
      expect(rc.roles, path.where).toContain(rs.sim.turns.at(-1)!.speakerRole);
      if (own.by) expect(rs.sim.turns.at(-1)!.speakerRole, path.where).toBe(own.by);
    }
  });
});

describe('real committee: the price squeeze', () => {
  const squeezes = (path: PathKey, sessions: Trajectory['sessions'] = []) => {
    const economics = dealEconomics(curriculum, deal(path, sessions));
    return TIERS.flatMap((tier) =>
      [0, 1, 2].map((drillIndex) => {
        const { rc, state, payload } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
        const drillId = curriculum.rubrics[tier].drills[drillIndex]!.id;
        const seats = committeeSeats(rc.arc, payload.personas, meetingSpeakers(rc, state));
        const squeeze = squeezeFor({ tier, sessions, meeting: { tier, mode: 'drill', drillId }, seats, signer: rc.vertical.buyer_reveals.economic_buyer.speaker, coSigner: economics.coSigner, overLimit: economics.overLimit, yearOneK: economics.yearOneK, lines: rc.vertical.squeezes });
        return { tier, drillId, seats, squeeze };
      })
    );
  };

  it('comes at most three times a deal, in different words, from someone at the table', () => {
    for (const path of paths) {
      const all = squeezes(path);
      const lines = new Set(all.flatMap(({ squeeze }) => (squeeze ? [squeeze.line] : [])));
      expect(lines.size, path.where).toBeGreaterThanOrEqual(2);
      expect(lines.size, path.where).toBeLessThanOrEqual(3);
      for (const { tier, squeeze, seats } of all) {
        if (tier === 1) expect(squeeze, `${path.where}: no price talk before value`).toBeNull();
        if (squeeze) expect(seats.map((seat) => seat.key), path.where).toContain(squeeze.asker);
        if (squeeze) expect(squeeze.line, path.where).not.toMatch(/[{}!—]/);
      }
    }
  });

  it('is asked once a pillar, and never again once a discount is given', () => {
    const path = paths[1]!;
    const first = squeezes(path).find(({ squeeze }) => squeeze)!;
    const session = (pct: number) => [{ id: 'a', tier: 2, mode: 'drill', drillId: first.drillId, price: { answer: pct ? 'traded' : 'held', pct } }] as unknown as Trajectory['sessions'];
    const held = squeezes(path, session(0));
    expect(held.filter(({ tier, drillId, squeeze }) => tier === 2 && drillId !== first.drillId && squeeze)).toEqual([]);
    expect(held.some(({ tier, squeeze }) => tier === 3 && squeeze)).toBe(true);
    expect(squeezes(path, session(20)).filter(({ drillId, squeeze }) => drillId !== first.drillId && squeeze)).toEqual([]);
  });

  it('asks just past a band that grows with the deal', () => {
    const bands = [100, 250, 600].map(discountBand);
    for (const band of bands) {
      expect(band.ownPct).toBeLessThan(band.termPct);
      expect(band.termPct).toBeLessThan(band.askPct);
    }
    expect(bands.map((band) => band.termPct)).toEqual([...new Set(bands.map((band) => band.termPct))].sort((a, b) => a - b));
    expect(new Set(paths.map((path) => discountBand(dealEconomics(curriculum, deal(path)).yearOneK).askPct)).size).toBeGreaterThan(1);
  });
});
