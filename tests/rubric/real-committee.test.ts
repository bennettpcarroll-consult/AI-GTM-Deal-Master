import { describe, expect, it } from 'vitest';
import { discountBand, squeezeFor } from '../../src/lib/anti-quiz';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS } from '../../src/lib/curriculum/schema';
import { dealBrief } from '../../src/lib/brief';
import { dealEconomics } from '../../src/lib/deal-economics';
import { chooseMove, committeeSeats, currentBeat, firstPickScore, meetingSpeakers, pressureFor, roomDone, setUpRoom, silentCoSigner, splitSentences, STREAK, type MoveKind, type RoomContext, type RoomState } from '../../src/lib/deal-room';
import { allPaths, type PathKey } from '../../src/lib/paths';
import { planReveal, proofDwellMs } from '../../src/lib/reveal';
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
        const squeeze = squeezeFor({ tier, sessions, meeting: { tier, mode: 'drill', drillId }, seats, signer: rc.vertical.buyer_reveals.economic_buyer.speaker, coSigner: economics.coSigner, coSigned: economics.coSigned, yearOneK: economics.yearOneK, lines: rc.vertical.squeezes });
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

describe('real committee: a trap has a consequence', () => {
  const pick = (rc: RoomContext, rs: RoomState, kind: MoveKind) => chooseMove(rc, rs, currentBeat(rc, rs)!.moves.findIndex((move) => move.kind === kind));
  const rooms = paths.flatMap((path) => TIERS.flatMap((tier) => [0, 1, 2].map((drillIndex) => ({ where: `${path.where}, tier ${tier} drill ${drillIndex + 1}`, ...setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex }) })))).filter(({ rc }) => !rc.arc);

  /** Trap the first question that opens a signal, then answer the alarmed person with `answer`, and play strongly to the end. */
  const crossed = ({ rc, state }: (typeof rooms)[number], answer: MoveKind) => {
    let rs = state;
    while (!roomDone(rs) && currentBeat(rc, rs)!.kind !== 'open') rs = pick(rc, rs, 'elite').state;
    const signal = currentBeat(rc, rs)?.signal;
    if (!signal || rs.sim.turns.some((turn) => turn.objection)) return null;
    rs = pick(rc, rs, 'trap').state;
    if (rs.walkedOut) return null;
    expect(rs.objection, 'every trap draws a question').toBeTruthy();
    const asked = rs.sim.turns.filter((turn) => turn.objection).length;
    const { state: after, outcome } = pick(rc, rs, answer);
    let end = after;
    while (!roomDone(end)) end = pick(rc, end, 'elite').state;
    return { signal, asked, after, outcome, end };
  };

  it('brings one hard question: a strong answer wins the signal back, any other loses it for the meeting', () => {
    let played = 0;
    for (const room of rooms) {
      const won = crossed(room, 'elite');
      if (!won) continue;
      played += 1;
      expect(won.asked, room.where).toBe(1);
      expect(won.after.sim.bindings[won.signal].bars, `${room.where}: back in play`).toBe(3);
      expect(won.outcome.lost, room.where).toBeUndefined();
      expect(won.end.sim.bindings[won.signal].bars, `${room.where}: can still be proven`).toBe(4);
      expect(won.end.sim.turns.filter((turn) => turn.objection).length, `${room.where}: once a meeting`).toBe(1);
      expect(firstPickScore(won.end), `${room.where}: the trap still counts`).toBeLessThan(100);
      const missed = crossed(room, 'weak')!;
      if (missed.after.walkedOut) continue;
      expect(missed.outcome.lost, room.where).toBeTruthy();
      expect(missed.end.sim.bindings[missed.signal].bars, room.where).toBe(1);
    }
    expect(played).toBeGreaterThan(300);
  });

  it('draws a harder question after a run of strong moves, at most once a pillar, and never in the first', () => {
    const drawn = new Map<string, number>();
    for (const { where, rc, state } of rooms) {
      let rs = state;
      let run = 0;
      while (!roomDone(rs)) {
        rs = pick(rc, rs, 'elite').state;
        run += 1;
        if (!rs.objection) continue;
        expect(rc.streak, where).toBe(true);
        expect(rc.tier, where).toBeGreaterThan(1);
        expect(run, where).toBeGreaterThanOrEqual(STREAK);
        const key = where.replace(/ drill \d$/, '');
        drawn.set(key, (drawn.get(key) ?? 0) + 1);
        rs = pick(rc, rs, 'elite').state;
      }
      expect(firstPickScore(rs), `${where}: strong play stays perfect`).toBe(100);
    }
    expect(Math.max(...drawn.values())).toBe(1);
    expect(drawn.size).toBeGreaterThan(80);
  });
});

describe('real committee: pressure nobody can predict', () => {
  it('lands curveballs in different meetings from deal to deal, never in the opening one', () => {
    const where = (path: PathKey) => TIERS.map((tier) => (tier - 1) * 3 + pressureFor(curriculum, { ...path, tier }).interrupt + 1);
    const all = paths.map(where);
    for (const meetings of all) expect(meetings).not.toContain(1);
    for (const tier of TIERS) {
      const share = [0, 1, 2].map((index) => all.filter((meetings) => meetings[tier - 1] === (tier - 1) * 3 + index + 1).length / all.length);
      expect(Math.max(...share), `pillar ${tier}: a curveball keeps landing on one meeting`).toBeLessThanOrEqual(0.65);
    }
  });

  it('stops one meeting short per deal: a strong answer keeps the agenda, a poor one costs the last topic', () => {
    for (const path of paths) {
      const stops = TIERS.flatMap((tier) => { const { hardStop } = pressureFor(curriculum, { ...path, tier }); return hardStop === null ? [] : [{ tier, drillIndex: hardStop }]; });
      const authored = setUpRoom(curriculum, { ...path, tier: 1, mode: 'drill', drillIndex: 0 }).rc.arc !== null;
      expect(stops.length, path.where).toBe(authored ? 0 : 1);
      for (const stop of stops) {
        const plans = (['elite', 'weak', 'trap'] as const).map((kind) => {
          const { rc, state } = setUpRoom(curriculum, { ...path, ...stop, mode: 'drill' });
          let rs = state;
          while (!roomDone(rs)) {
            const beat = currentBeat(rc, rs)!;
            rs = chooseMove(rc, rs, beat.moves.findIndex((move) => move.kind === (beat.kind === 'interrupt' ? kind : 'elite'))).state;
          }
          expect(rs.interrupted, `${path.where}: the hard stop never came`).toBe(true);
          return { left: rs.plan.length, score: firstPickScore(rs) };
        });
        expect(plans[1]!.left, path.where).toBe(plans[0]!.left - 1);
        expect(plans[2]!.left, path.where).toBe(plans[0]!.left - 1);
        expect(plans[0]!.score, path.where).toBe(100);
        expect(plans[1]!.score, `${path.where}: the lost topic still counts`).toBeLessThan(100);
      }
    }
  });

  it('writes each hard stop with a real decoy and no tell', () => {
    const sets = curriculum.room.hard_stop;
    const ranks = [0, 0, 0];
    for (const { line, catch: risk, moves, heard } of sets) {
      expect(splitSentences(line).filter((sentence) => sentence === risk).length, line).toBe(1);
      expect(splitSentences(line).length, line).toBeGreaterThanOrEqual(2);
      const lengths = Object.values(moves).map((move) => move.length);
      expect(Math.max(...lengths) / Math.min(...lengths), line).toBeLessThanOrEqual(2);
      expect(/\?/.test(moves.weak + moves.trap), line).toBe(true);
      for (const thought of Object.values(heard)) expect(words(thought), thought).toBeLessThanOrEqual(12);
      ranks[[moves.weak, moves.trap].filter((move) => move.length < moves.elite.length).length]! += 1;
    }
    expect(Math.max(...ranks) / sets.length).toBeLessThanOrEqual(0.5);
  });
});

describe('real committee: people who affect each other', () => {
  const pick = (rc: RoomContext, rs: RoomState, kind: MoveKind) => chooseMove(rc, rs, currentBeat(rc, rs)!.moves.findIndex((move) => move.kind === kind));

  it('gives every person one link to a colleague, with a reason of its own, and every deal someone who can block', () => {
    const reasons = new Set<string>();
    for (const scenario of Object.values(curriculum.scenarios)) {
      const committee = scenario.deal.buying_committee;
      for (const { role, link } of committee) {
        expect(link.to, `${scenario.id}: ${role}`).not.toBe(role);
        expect(committee.map((member) => member.role), `${scenario.id}: ${role}`).toContain(link.to);
        expect(words(link.why), link.why).toBeLessThanOrEqual(12);
        expect(/[!—]/.test(link.why), link.why).toBe(false);
        expect(reasons.has(link.why), `reused: ${link.why}`).toBe(false);
        reasons.add(link.why);
      }
      expect(committee.some(({ link }) => link.kind === 'blocks'), scenario.id).toBe(true);
    }
  });

  it('cools somebody only for a link the brief already showed, at most once a meeting, never in Pillar 1', () => {
    const cooledOn = new Set<string>();
    for (const path of paths) for (const tier of TIERS) for (const drillIndex of [0, 1, 2]) {
      const where = `${path.where}, tier ${tier} drill ${drillIndex + 1}`;
      const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
      const brief = dealBrief(curriculum, deal(path));
      let rs = state;
      let count = 0;
      while (!roomDone(rs)) {
        const { state: next, outcome } = pick(rc, rs, 'elite');
        if (outcome.cooled) {
          count += 1;
          const { role, why } = outcome.cooled;
          expect(tier, where).toBeGreaterThan(1);
          expect(outcome.evidence?.level, `${where}: only won proof cools anyone`).toBe('verbatim');
          expect(next.cold, where).toContain(role);
          const shown = brief.people.find((person) => role === person.role || role.endsWith(`, ${person.role}`));
          expect(shown?.link, `${where}: ${role} cooled with nothing in the brief to foresee it`).toMatchObject({ kind: 'blocks', why });
          const plan = planReveal({ prev: rs, next, outcome, goal: null, coached: true, reduced: false, brisk: true });
          expect(plan.at.next ?? plan.plannedMs, `${where}: gone before anyone could read it`).toBeGreaterThanOrEqual(plan.at.state! + proofDwellMs(words(why)));
          cooledOn.add(path.where);
        }
        rs = next;
      }
      expect(count, where).toBeLessThanOrEqual(1);
    }
    expect(cooledOn.size / paths.length, 'most deals carry a trade-off').toBeGreaterThan(0.8);
  });

  it('warms the people who trust whoever was won over', () => {
    let warmed = 0;
    for (const path of paths) {
      const { rc, state } = setUpRoom(curriculum, { ...path, tier: 2, mode: 'drill', drillIndex: 0 });
      if (rc.arc) continue;
      const { state: after, outcome } = pick(rc, { ...state, cold: [...rc.roles] }, 'elite');
      const by = state.sim.turns.at(-1)!.speakerRole;
      expect(after.cold, path.where).not.toContain(by);
      for (const { role, link } of rc.vertical.buying_committee) {
        if (link.to !== by) continue;
        if (link.kind === 'blocks') expect(after.cold, path.where).toContain(role);
        else {
          expect(after.cold, path.where).not.toContain(role);
          warmed += 1;
        }
      }
      expect(outcome.kind).toBe('elite');
    }
    expect(warmed).toBeGreaterThan(20);
  });

  it('has the second signer speak wherever they must sign, in the meeting that asks for a date', () => {
    let silent = 0;
    for (const path of paths) {
      const second = silentCoSigner(curriculum, path);
      const { coSigned } = dealEconomics(curriculum, deal(path));
      if (!second) continue;
      silent += 1;
      expect(coSigned, path.where).toBe(true);
      expect(`${second.line}${second.catch}`, path.where).not.toMatch(/[{}]/);
      expect(second.line, path.where).toMatch(/A\$/);
      const { rc, state } = setUpRoom(curriculum, { ...path, tier: 4, mode: 'drill', drillIndex: 0 });
      let rs = state;
      while (!roomDone(rs)) rs = pick(rc, rs, 'elite').state;
      expect(rs.sim.turns.some((turn) => turn.interrupt && turn.speakerRole === second.speaker), `${path.where}: ${second.speaker} never spoke`).toBe(true);
    }
    // A 3-year term always goes to its second signer (2026-12-23), whatever the total, so more deals hear from them.
    expect(silent).toBe(39);
  });

  it('writes the second signer with a real decoy, no tell and short lines', () => {
    const ranks = [0, 0, 0];
    const sets = curriculum.room.co_sign;
    for (const { line, catch: risk, moves, replies, heard } of sets) {
      expect(splitSentences(line).filter((sentence) => sentence === risk).length, line).toBe(1);
      const lengths = Object.values(moves).map((move) => move.length);
      expect(Math.max(...lengths) / Math.min(...lengths), line).toBeLessThanOrEqual(2);
      expect(/\?/.test(moves.weak + moves.trap), `${line}: the strong move is the only question`).toBe(true);
      for (const text of [line, ...Object.values(moves), ...Object.values(replies)]) expect(words(text), text).toBeLessThanOrEqual(35);
      for (const thought of Object.values(heard)) expect(words(thought), thought).toBeLessThanOrEqual(12);
      ranks[[moves.weak, moves.trap].filter((move) => move.length < moves.elite.length).length]! += 1;
    }
    expect(Math.max(...ranks) / sets.length).toBeLessThanOrEqual(0.5);
  });
});
