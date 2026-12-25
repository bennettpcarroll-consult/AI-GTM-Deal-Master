import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import type { Tier } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, firstPickScore, roomDone, setUpRoom, type RoomState } from '../../src/lib/deal-room';
import { dealBoard } from '../../src/lib/deal-board';
import { dealEconomics, deskLine } from '../../src/lib/deal-economics';
import { forecastFor, forecastWithMeeting, provenSignals } from '../../src/lib/forecast';
import { gradeSession } from '../../src/lib/grader';
import { discountBand, priceMoveFor, type PushbackChoice } from '../../src/lib/anti-quiz';
import { allPaths, type PathKey } from '../../src/lib/paths';
import type { SessionRecord, Trajectory } from '../../src/lib/store';
import { trajectoryId } from '../../src/lib/composer';
import { roomSource } from '../helpers/room';

/**
 * Deal truth (rigor audit 2026-12-21, wave 1): the state every screen reads never contradicts itself. The audit found the
 * room naming the wrong stage on 816 of 1,044 won meetings, one lost meeting erasing eight proofs, and a 22% giveaway
 * approved at full price, all with the other gates green. Every path is played here.
 */
const curriculum = loadCurriculum();
const TIERS: Tier[] = [1, 2, 3, 4];
const paths = allPaths(curriculum);
const read = (path: string) => readFileSync(path, 'utf8');

function deal(path: PathKey, sessions: SessionRecord[] = []): Trajectory {
  return {
    id: trajectoryId(path.clusterId, path.verticalId, path.seatId),
    clusterId: path.clusterId,
    verticalId: path.verticalId,
    ...(path.seatId ? { seatId: path.seatId } : {}),
    createdAt: '2026-12-22T00:00:00.000Z',
    sessions,
    drills: {},
    boss: {}
  };
}

/** One meeting played with one kind of move throughout, graded and recorded the way the room records it. */
const BAND = discountBand(200);

function play(path: PathKey, tier: Tier, drillIndex: number, kind: 'elite' | 'weak', price?: PushbackChoice): SessionRecord {
  const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
  let rs: RoomState = state;
  while (!roomDone(rs)) {
    const beat = currentBeat(rc, rs)!;
    rs = chooseMove(rc, rs, beat.moves.findIndex((move) => move.kind === kind)).state;
  }
  const result = gradeSession(curriculum.rubrics[tier], rs.sim, { firstPick: firstPickScore(rs), walkedOut: rs.walkedOut });
  return {
    id: `${tier}-${drillIndex}-${kind}`,
    tier,
    mode: 'drill',
    drillId: curriculum.rubrics[tier].drills[drillIndex]!.id,
    score: result.score,
    passed: result.passed,
    autoFailIds: [],
    tested: result.targetSignals,
    ...(price ? { price: priceMoveFor(price, BAND) } : {}),
    bindings: rs.sim.bindings,
    transcript: rs.sim.turns,
    createdAt: '2026-12-22T00:00:00.000Z'
  };
}

const won = new Map(paths.map((path) => [path, TIERS.flatMap((tier) => [0, 1, 2].map((index) => play(path, tier, index, 'elite')))]));

describe('deal truth: every screen reads one deal', () => {
  it('the room and the debrief name the same stage, and a won meeting never moves the deal back, on every path', () => {
    for (const [path, records] of won) {
      records.forEach((record, index) => {
        const where = `${path.where} meeting ${index + 1}`;
        expect(record.passed, where).toBe(true);
        const before = forecastFor(curriculum, deal(path, records.slice(0, index)));
        const room = forecastWithMeeting(curriculum, deal(path, records.slice(0, index)), record);
        const debrief = forecastFor(curriculum, deal(path, records.slice(0, index + 1)));
        expect(room, where).toEqual(debrief);
        expect(room.stage, where).toBeGreaterThanOrEqual(before.stage);
      });
    }
  });

  it('a lost meeting reopens only what it tested, and the board agrees with the forecast, on every path', () => {
    for (const [path, records] of won) {
      for (const index of [3, 6, 9]) {
        const record = records[index]!;
        const lost = play(path, record.tier, index % 3, 'weak');
        expect(lost.passed, path.where).toBe(false);
        const sessions = [...records.slice(0, index), lost];
        const kept = provenSignals(deal(path, sessions));
        for (const signal of provenSignals(deal(path, records.slice(0, index)))) {
          if (!lost.tested!.includes(signal)) expect(kept.has(signal), `${path.where} meeting ${index + 1} lost ${signal}`).toBe(true);
        }
        const board = dealBoard(curriculum, deal(path, sessions)).filter((row) => row.state === 'proven').map((row) => row.signal);
        expect(new Set(board), path.where).toEqual(kept);
      }
    }
  });

  it('a session saved before `tested` never reopens a signal the buyer did not speak to', () => {
    const [path, records] = [...won][0]!;
    const { tested, ...legacy } = play(path, 3, 0, 'weak');
    expect(tested!.length).toBeGreaterThan(0);
    const spoken = new Set(Object.values(legacy.bindings).filter((binding) => binding.bars > 1).map((binding) => binding.signal));
    const before = provenSignals(deal(path, records.slice(0, 6)));
    const after = provenSignals(deal(path, [...records.slice(0, 6), legacy]));
    expect([...before].filter((signal) => !after.has(signal)).every((signal) => spoken.has(signal))).toBe(true);
  });
});

describe('deal truth: a price given away is gone', () => {
  it('holding keeps Year 1, a trade costs 20% and a concession 22%, on every path', () => {
    for (const [path, records] of won) {
      const list = dealEconomics(curriculum, deal(path)).yearOneK;
      const after = (answer: PushbackChoice) => dealEconomics(curriculum, deal(path, [{ ...records[3]!, price: priceMoveFor(answer, BAND) }]));
      expect(after('held').yearOneK, path.where).toBe(list);
      expect(after('traded').yearOneK, path.where).toBeLessThan(list);
      expect(after('conceded').yearOneK, path.where).toBeLessThan(after('traded').yearOneK);
      expect(after('conceded').threeYearK, path.where).toBeLessThan(dealEconomics(curriculum, deal(path)).threeYearK);
    }
  });

  it('the discount stays with the deal, and only a new run of that meeting can take it back', () => {
    const [path, records] = [...won][0]!;
    const given = { ...records[3]!, price: priceMoveFor('conceded', BAND) };
    expect(dealEconomics(curriculum, deal(path, [given, records[4]!])).discountPct).toBe(22);
    expect(dealEconomics(curriculum, deal(path, [given, { ...records[3]!, price: priceMoveFor('held', BAND) }])).discountPct).toBe(0);
  });

  it('the deal desk never approves a price past the band', () => {
    const words = curriculum.room.deal_desk;
    for (const [path, records] of won) {
      const economics = dealEconomics(curriculum, deal(path, [{ ...records[3]!, price: priceMoveFor('conceded', BAND) }]));
      for (const sized of [true, false]) {
        const line = deskLine(economics, { passed: true, sized, stage: 3, signerKnown: true, walkedOutBy: null, price: priceMoveFor('conceded', BAND) }, words);
        expect(line, path.where).toMatch(/^Held · 22%/);
        expect(line, path.where).not.toContain('Approved');
      }
      expect(deskLine(economics, { passed: true, sized: true, stage: 3, walkedOutBy: null, price: priceMoveFor('traded', BAND) }, words)).toContain('3-year term');
    }
  });
});

describe('deal truth: the words match the state', () => {
  const room = roomSource();
  it('the room previews the record the debrief saves', () => {
    expect(room).toContain('forecastWithMeeting(curriculum, trajectory, gradeRoom().record)');
    expect(room).toContain('const { result, record } = gradeRoom();');
  });
  it('a lost meeting names its own missed targets, and nothing already proven is called open', () => {
    expect(room).toMatch(/!grade\.passed\s*\? grade\.targetSignals\.filter/);
    // The debrief, the ledger and the room name proof in the deal board's own words (2026-12-25): no second vocabulary.
    expect(room).toContain("return words[row.level ?? 'claimed'];");
    expect(room).toContain('curriculum.room.board[liveLevel(priorBoard, captured, meetingNumber)]');
    for (const file of ['src/components/room/debrief.tsx', 'src/components/room/table.tsx', 'src/components/reveal/deal-sheet.tsx', 'src/components/app-shell.tsx', 'src/components/room-session.tsx']) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/'(?:Verified|Confirmed|Unlocked|Opened)(?: again)?'|>Opened ·|signals? (?:not )?verified/);
    }
    expect(room).toContain("deskStamp(deskVerdict(deskOutcome), Boolean(after.slipped))");
  });
});
