import { describe, expect, it } from 'vitest';
import { deriveDelegationOptions, derivePreCallPlays } from '../../src/lib/account-pod';
import { sessionMisses } from '../../src/components/room/meeting';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import type { Tier } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, prepReach, roomDone, seatPostureFor, setUpRoom, withPrep, type MoveKind, type RoomContext, type RoomState } from '../../src/lib/deal-room';
import { weeksLost } from '../../src/lib/deal-calendar';
import { roleDomain } from '../../src/lib/listeners';
import { allPaths } from '../../src/lib/paths';
import { playDeal } from '../helpers/play-deal';

/**
 * Choices count in the room (Benney, 2026-12-26): the huddle pick changes the meeting, and one silent person can object.
 * Every meeting of every path is read, so neither can become theatre on some deals again.
 */
const curriculum = loadCurriculum();
const words = (text: string) => text.trim().split(/\s+/).length;
const meetings = allPaths(curriculum).flatMap((path) =>
  Array.from({ length: 12 }, (_, index) => {
    const tier = (Math.floor(index / 3) + 1) as Tier;
    const drillIndex = index % 3;
    const room = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
    const signals = room.state.sim.targetSignals;
    const picks = drillIndex === 0
      ? derivePreCallPlays({ signals, yearOne: null, tier, seName: 'Meera', rvpName: 'Darius' })
      : deriveDelegationOptions({ nextSignals: signals, yearOne: null, tier, nextDrillNumber: drillIndex + 1 });
    return { where: `${path.where}, meeting ${index + 1}`, meeting: index + 1, picks, ...room };
  })
);
const play = (rc: RoomContext, rs: RoomState, kind: MoveKind) => chooseMove(rc, rs, currentBeat(rc, rs)!.moves.findIndex((move) => move.kind === kind));
/** The meeting played well but for one soft answer, at move `at`. */
const oneSoft = (rc: RoomContext, start: RoomState, at: number) => {
  let rs = start;
  for (let move = 0; !roomDone(rs); move += 1) rs = play(rc, rs, move === at ? 'weak' : 'elite').state;
  return rs;
};
const objections = (rs: RoomState) => rs.sim.turns.filter((turn) => turn.objection);

/** Meetings where the two picks reach the same people, so the pick only changes what is on the table. Lower it, never raise it. */
const NO_REACH_MAX = 15;
/** Meetings where one soft answer can draw a silent person's question. Raise it, never lower it. */
const SILENT_ASKS_MIN = 240;

describe('the huddle pick changes the meeting', () => {
  it('offers two picks for two different jobs, before every meeting', () => {
    for (const { where, picks } of meetings) expect(picks[0].covers, where).not.toBe(picks[1].covers);
  });

  it('wins somebody or leaves somebody asking, by name, and differently for each pick', () => {
    let none = 0;
    const deals = new Map<string, number>();
    for (const { where, rc, picks } of meetings) {
      const deal = where.split(', meeting')[0]!;
      const [first, second] = picks.map((pick) => prepReach(rc, pick.covers));
      if (JSON.stringify(first) === JSON.stringify(second)) none += 1;
      else deals.set(deal, (deals.get(deal) ?? 0) + 1);
    }
    expect(deals.size, 'every deal').toBe(allPaths(curriculum).length);
    expect(Math.min(...deals.values()), 'most meetings of every deal').toBeGreaterThanOrEqual(8);
    expect(none, 'only ever falls').toBeLessThanOrEqual(NO_REACH_MAX);
  });

  it('wins the person it was for on the first strong move, and only them', () => {
    for (const { where, rc, state, picks } of meetings) {
      for (const pick of picks) {
        const { ready } = prepReach(rc, pick.covers);
        const { state: after, outcome } = play(withPrep(rc, pick.covers), state, 'elite');
        expect(outcome.readied ?? null, where).toBe(ready);
        if (ready) expect(after.warm, where).toContain(ready);
        if (ready) expect(['open', 'leaning_in'], where).toContain(seatPostureFor(after, ready));
      }
    }
  });

  it('answers the person it covers: a soft answer draws no question from them', () => {
    let spared = 0;
    for (const { where, rc, state, picks } of meetings) {
      if (rc.arc === null && rc.streak) continue; // A run of strong moves draws its own question.
      for (const pick of picks) {
        const covered = withPrep(rc, pick.covers);
        for (let at = 0; at < 4; at += 1) {
          const plain = objections(oneSoft(rc, state, at))[0];
          const now = objections(oneSoft(covered, state, at))[0];
          if (plain && !now) spared += 1;
          if (now && rc.silent.includes(now.speakerRole) && !rc.arc) expect(roleDomain(now.speakerRole), `${where}: "${now.content}"`).not.toBe(pick.covers);
          if (now && rc.arc) expect(rc.answers[now.content]!.asks, `${where}: "${now.content}"`).not.toBe(pick.covers);
        }
      }
    }
    expect(spared).toBeGreaterThan(0);
  });
});

describe('a silent person can object', () => {
  it('once a meeting at most, from a seated person with no line of their own, and never in the first meeting', () => {
    let asks = 0;
    for (const { where, meeting, rc, state } of meetings) {
      let drawn = false;
      for (let at = 0; at < 8; at += 1) {
        const raised = objections(oneSoft(rc, state, at));
        expect(raised.length, where).toBeLessThanOrEqual(1);
        for (const turn of raised) {
          expect(rc.away, where).not.toContain(turn.speakerRole);
          if (rc.arc) expect(rc.silent, `${where}: "${turn.content}"`).toContain(turn.speakerRole);
          if (rc.silent.includes(turn.speakerRole)) drawn = true;
        }
        if (meeting === 1) expect(raised, where).toEqual([]);
      }
      if (drawn) asks += 1;
    }
    expect(asks, 'only ever rises').toBeGreaterThanOrEqual(SILENT_ASKS_MIN);
  });

  it('leaves a well played meeting alone in an authored deal, and counts the question as one more move', () => {
    for (const { where, rc, state } of meetings.filter(({ rc }) => rc.arc)) {
      expect(objections(oneSoft(rc, state, 99)), where).toEqual([]);
      const rs = oneSoft(rc, state, 0);
      const interrupts = rs.interrupted ? 1 : 0;
      expect(rs.picks.length, where).toBe(rs.arcLength! + interrupts + objections(rs).length);
    }
  });

  it('comes back in daily reps when it is missed, like any other move', () => {
    const { rc, state } = meetings.find(({ rc, state }) => rc.arc && [0, 1, 2, 3].some((at) => objections(oneSoft(rc, state, at)).length))!;
    let rs = state;
    while (!rs.objection) rs = play(rc, rs, 'weak').state;
    rs = play(rc, rs, 'trap').state;
    const miss = sessionMisses(rs.picks, '1:drill:d2', true).find((each) => each.beatId.includes('objection'))!;
    expect(miss.replay?.options[miss.replay.answer]).toBe(rs.picks.at(-1)!.elite);
  });
});

describe('the debrief says what a meeting cost', () => {
  it('in weeks: none for a won meeting, one for a soft one, two for a second in a row, on every path', () => {
    for (const path of allPaths(curriculum)) {
      const { deal } = playDeal(curriculum, path, (meeting) => (meeting < 3 ? 'elite' : 'weak'), 4);
      expect(deal.sessions.slice(-4).map((_, index, last) => {
        const sessions = deal.sessions.slice(0, deal.sessions.length - last.length + index + 1);
        return weeksLost(curriculum, { ...deal, sessions }, sessions.at(-1)!.id);
      }), path.where).toEqual([0, 0, 1, 2]);
    }
  });
});

describe('the questions written for authored deals', () => {
  const arcs = Object.values(curriculum.arcs);
  const questions = arcs.flatMap((arc) => (arc.silent_objections ?? []).map((question) => ({ arc, ...question })));

  it('gives every authored deal three, each from a person in its cast, about their own job', () => {
    for (const arc of arcs) {
      const cast = new Set(arc.pillars.flatMap((pillar) => pillar.cast.map((member) => `${member.name}, ${member.role}`)));
      const own = arc.silent_objections ?? [];
      expect(own.length, arc.id).toBe(3);
      expect(new Set(own.map((question) => question.by)).size, arc.id).toBe(3);
      for (const question of own) expect(cast, arc.id).toContain(question.by);
    }
  });

  it('asks each of them where that person sits silent', () => {
    for (const { arc, by, line } of questions) {
      const rooms = meetings.filter(({ rc }) => rc.arc?.arc.id === arc.id && rc.silent.includes(by));
      expect(rooms.length, `${arc.id}: "${line}"`).toBeGreaterThan(0);
    }
  });

  it('shares no line with another, and gives nothing away by form', () => {
    const seen = new Set<string>();
    const ranks = [0, 0, 0];
    for (const { arc, line, moves, replies, heard, why } of questions) {
      for (const text of [line, ...Object.values(moves), ...Object.values(replies), ...Object.values(heard), why]) {
        expect(seen.has(text), `${arc.id}: "${text}"`).toBe(false);
        expect(text, arc.id).not.toMatch(/[—!;]/);
        seen.add(text);
      }
      const lengths = Object.values(moves).map((move) => move.length);
      expect(Math.max(...lengths) / Math.min(...lengths), moves.elite).toBeLessThanOrEqual(2);
      if (moves.elite.includes('?')) expect(/\?/.test(moves.weak + moves.trap), moves.elite).toBe(true);
      for (const thought of Object.values(heard)) expect(words(thought), thought).toBeLessThanOrEqual(12);
      ranks[[moves.weak, moves.trap].filter((move) => move.length < moves.elite.length).length]! += 1;
    }
    for (const count of ranks) expect(count / questions.length).toBeLessThanOrEqual(0.45);
  });
});
