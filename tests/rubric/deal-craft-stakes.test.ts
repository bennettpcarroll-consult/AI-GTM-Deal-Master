import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import type { Tier } from '../../src/lib/curriculum/ids';
import { carryFrom, chooseMove, currentBeat, firstPickScore, objectionsHeard, roomDone, setUpRoom, type RoomState } from '../../src/lib/deal-room';
import { allPaths, type PathKey } from '../../src/lib/paths';
import { careerRecord } from '../../src/lib/career';
import { dealBoard } from '../../src/lib/deal-board';
import { dealEconomics, formatMoneyK } from '../../src/lib/deal-economics';
import { dealWarned } from '../../src/lib/deal-life';
import { dealStanding, moneyWorking, tableFor } from '../../src/lib/deal-stakes';
import { briefFaces } from '../../src/lib/brief-faces';
import { dealBrief } from '../../src/lib/brief';
import { playDeal, playMeeting, type Style } from '../helpers/play-deal';

/**
 * Deal craft, part 3 (2026-12-26): what is at stake. A lost meeting is not replayed: it opens on the person it lost, and
 * the first move is to win them back. The Deal page says where the deal stands and who is waiting, the money shows its working, and
 * the deals that are over add up to a record.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const BROKEN = /[{}—]|undefined|null|NaN/;

function heldAgain(path: PathKey, meeting: number, style: Style, attempt = 1) {
  const tier = Math.ceil(meeting / 3) as Tier;
  const drillIndex = (meeting - 1) % 3;
  const lost = { ...playMeeting(curriculum, path, meeting, style), passed: false };
  const carry = carryFrom([lost], tier, curriculum.rubrics[tier].drills.map((drill) => drill.id), drillIndex);
  const input = { ...path, tier, mode: 'drill' as const, drillIndex, heardObjections: objectionsHeard([lost]) };
  return { lost, first: setUpRoom(curriculum, input), again: setUpRoom(curriculum, { ...input, attempt, carry }) };
}
const texts = (room: { rc: Parameters<typeof currentBeat>[0]; state: RoomState }) => currentBeat(room.rc, room.state)!.moves.map((move) => move.text).sort();

describe('a meeting held again', () => {
  it('opens on moves the first try never had, asked by whoever it lost, naming what was missed, on every path and meeting', () => {
    for (const path of paths) for (let meeting = 1; meeting <= 12; meeting += 1) for (const style of ['trap', 'weak'] as const) {
      const where = `${path.where} M${meeting} ${style}`;
      const { lost, first, again } = heldAgain(path, meeting, style);
      const beat = currentBeat(again.rc, again.state)!;
      expect(beat.kind, where).toBe('repair');
      const before = new Set([...texts(first), ...lost.transcript.filter((turn) => turn.speaker === 'learner').map((turn) => turn.content)]);
      for (const move of beat.moves) {
        expect(before.has(move.text), where).toBe(false);
        expect(move.text, where).not.toMatch(BROKEN);
      }
      const buyers = lost.transcript.filter((turn) => turn.speaker === 'buyer');
      if (lost.walkedOut) expect(again.state.sim.turns[0]!.speakerRole, where).toBe(buyers.at(-1)!.speakerRole);
      const strong = beat.moves.find((move) => move.kind === 'elite')!.text;
      const words = curriculum.room.repair;
      expect([...Object.values(words.did), ...Object.values(words.open)].some((did) => strong.includes(did)), `${where}: ${strong}`).toBe(true);
    }
  }, 120_000);

  it('is still winnable, counts the repair as a move, and then plays the meeting as planned', () => {
    for (const path of paths) for (const meeting of [1, 5, 9]) {
      const where = `${path.where} M${meeting}`;
      const { again, first } = heldAgain(path, meeting, 'trap');
      let rs = again.state;
      const ids: string[] = [];
      while (!roomDone(rs)) rs = chooseMove(again.rc, rs, currentBeat(again.rc, rs)!.moves.findIndex((move) => move.kind === 'elite')).state;
      for (const turn of rs.sim.turns) ids.push(turn.id);
      expect(rs.walkedOut, where).toBe(false);
      expect(firstPickScore(rs), where).toBe(100);
      expect(new Set(ids).size, where).toBe(ids.length);
      expect(rs.sim.turns.map((turn) => turn.content), where).toContain(first.state.sim.turns[0]!.content);
      for (const signal of rs.sim.targetSignals) expect(rs.sim.bindings[signal].bars, `${where} ${signal}`).toBe(4);
    }
  }, 60_000);

  it('never opens two tries in a row on the same moves, and hides the strong one', () => {
    for (const path of paths) {
      const sets = [1, 2, 3, 4].map((attempt) => heldAgain(path, 2, 'trap', attempt).again.rc.repair!.id);
      expect(new Set(sets).size, path.where).toBe(4);
    }
    const words = curriculum.room.repair;
    for (const set of [...words.walked_out, ...words.no_step]) {
      const lengths = [set.moves.elite.length, set.moves.weak.length, set.moves.trap.length];
      expect(Math.max(...lengths) - Math.min(...lengths), set.line).toBeLessThanOrEqual(30);
      for (const mode of Object.values(set.failures)) expect(curriculum.failureModes[mode], mode).toBeTruthy();
    }
    const longest = [...words.walked_out, ...words.no_step].filter((set) => set.moves.elite.length > Math.max(set.moves.weak.length, set.moves.trap.length)).length;
    expect(longest).toBeLessThanOrEqual(3);
    expect(Object.keys(words.did).sort()).toEqual(Object.keys(curriculum.failureModes).sort());
  });
});

describe('what is at stake', () => {
  it('says where the deal stands in prose once a meeting has been held, and never after it is over', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, (meeting) => (meeting % 3 === 0 ? 'trap' : 'elite'), 8);
      for (let held = 0; held <= deal.sessions.length; held += 1) {
        const then = { ...deal, ending: undefined, finalReview: undefined, sessions: deal.sessions.slice(0, held) };
        const standing = dealStanding(then);
        if (held === 0) expect(standing, path.where).toBeNull();
        else expect(curriculum.room.stakes[standing!], path.where).toMatch(/^[A-Z][^{}—%\d]+$/);
        expect(standing === 'last', `${path.where} ${held}`).toBe(dealWarned(then));
      }
      expect(dealStanding({ ...deal, finalReview: { passed: true, bestScore: 100 } })).toBeNull();
    }
  }, 60_000);

  it('draws the next meeting over the table its room sets, with one face a person and whoever was left guarded marked', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 2);
      const faces = briefFaces(curriculum, deal, dealBrief(curriculum, deal));
      const table = tableFor(curriculum, deal, 1, 2);
      expect(table.length, path.where).toBeGreaterThan(1);
      expect(table.length, path.where).toBeLessThanOrEqual(5);
      expect(new Set(table.map((person) => person.name)).size, path.where).toBe(table.length);
      for (const person of table) {
        expect(person.face, `${path.where} ${person.key}`).toBeTruthy();
        const brief = faces[person.key.split(', ')[0]!];
        if (brief && !person.key.includes(', ')) expect(person.name, path.where).toBe(brief.firstName);
      }
      expect(table.some((person) => person.guarded), path.where).toBe(false);
      const last = deal.sessions.at(-1)!;
      const cold = tableFor(curriculum, { ...deal, sessions: [...deal.sessions.slice(0, -1), { ...last, cold: [table[0]!.key] }] }, 1, 2);
      expect(cold.filter((person) => person.guarded).map((person) => person.key), path.where).toEqual([table[0]!.key]);
    }
  }, 60_000);

  it('works Year 1 out from the volume, the share and the discount, and the sum is the figure on the deal', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 2);
      for (const pct of [0, 10]) {
        const priced = pct ? { ...deal, sessions: deal.sessions.map((session, index) => (index === 1 ? { ...session, price: { answer: 'conceded' as const, pct } } : session)) } : deal;
        const economics = dealEconomics(curriculum, priced);
        const line = moneyWorking(economics, curriculum.room.stakes.working);
        expect(line, path.where).not.toMatch(BROKEN);
        expect(line, path.where).toContain(formatMoneyK(economics.runRateK));
        expect(line, path.where).toContain(`${economics.yearOneSharePct}%`);
        expect(line.includes('% off'), path.where).toBe(economics.discountPct > 0);
        expect(Math.abs((economics.runRateK * economics.yearOneSharePct * (100 - economics.discountPct)) / 10_000 - economics.yearOneK), path.where).toBeLessThan(1);
      }
    }
  }, 60_000);
});

describe('a seller’s record', () => {
  const [one, two] = [paths[0]!, paths[1]!];
  const won = playDeal(curriculum, one, () => 'elite').deal;
  const lost = playDeal(curriculum, two, () => 'weak').deal;

  it('adds up only the deals that are over, from the deals themselves', () => {
    expect(won.finalReview?.passed).toBe(true);
    expect(lost.ending).toBeTruthy();
    const open = playDeal(curriculum, two, () => 'elite', 3).deal;
    expect(careerRecord(curriculum, [open])).toBeNull();
    const record = careerRecord(curriculum, [won, lost, open])!;
    expect(record).toMatchObject({ closed: 2, won: 1, onTime: 1, hostile: 0 });
    expect(dealBoard(curriculum, won).some((row) => row.signal === 'metrics' && row.state === 'proven')).toBe(true);
    expect(record.yearOneK).toBe(dealEconomics(curriculum, won).yearOneK);
    expect(record.threeYearK).toBe(dealEconomics(curriculum, won).threeYearK);
  });

  it('counts a hostile room once however often it is won, and price only when it was given away', () => {
    const [first, second] = won.sessions;
    const deal = { ...won, sessions: [{ ...first!, hostile: true as const }, { ...first!, id: 'again', hostile: true as const }, { ...second!, hostile: true as const, passed: false, price: { answer: 'conceded' as const, pct: 10 } }, { ...second!, id: 'held', price: { answer: 'held' as const, pct: 0 } }] };
    const record = careerRecord(curriculum, [deal])!;
    expect(record.hostile).toBe(1);
    expect(record.price).toEqual({ kept: 1, of: 2 });
  });
});
