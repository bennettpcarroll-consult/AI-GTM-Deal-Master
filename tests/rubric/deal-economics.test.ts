import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum, scenarioFor } from '../../src/lib/curriculum/load';
import { chooseMove, currentBeat, roomDone, roomProgress, setUpRoom, type RoomState } from '../../src/lib/deal-room';
import { championNote, costSheet, dealEconomics, deskLine, formatMoneyK, moneyLine } from '../../src/lib/deal-economics';
import { allPaths } from '../../src/lib/paths';
import { addOrActivateTrajectory, emptyAppState } from '../../src/lib/store';

/**
 * One deal model (Round 14, W1; docs/flywheel/round-14-synthesis.md). Benney, 2026-12-14: "real deal mechanics and actual
 * tension in the progression". Every deal is sized from its buyers' own lines: the Year 1 commit is their stated share of
 * the forecast, the 3-year commit follows their ramp, and every figure is simulated and says so. The ACV floor, the
 * percentages on the debrief and the huddle, and the "Sim ·" label are gone; one deal desk line speaks instead.
 */
const ROOT = join(__dirname, '../..');
const curriculum = loadCurriculum();
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const trajectoryFor = (path: ReturnType<typeof allPaths>[number]) =>
  addOrActivateTrajectory(emptyAppState(), path.clusterId, path.verticalId, [], '2026-12-14T00:00:00.000Z', path.seatId).trajectories[0]!;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : /\.tsx?$/.test(name) ? [full] : [];
  });
}

describe('one deal model from the buyers\' own lines (Round 14, T1)', () => {
  it('every scenario states the Year 1 share and growth its ramp line describes', () => {
    for (const scenario of Object.values(curriculum.scenarios)) {
      const profile = scenario.consumption_profile;
      expect(profile.year_one_share_pct, scenario.id).toBeGreaterThanOrEqual(5);
      expect(profile.year_one_share_pct, scenario.id).toBeLessThanOrEqual(100);
      // A share stated in the line as a percent is the number in the data.
      const stated = profile.reveals.ramp.verbatim.match(/(\d+) percent/);
      if (stated) expect(profile.year_one_share_pct, scenario.id).toBe(Number(stated[1]));
    }
  });

  it('sizes every path: Year 1 under the run rate, a 3-year commit above Year 1, in Australian dollars', () => {
    for (const path of allPaths(curriculum)) {
      const economics = dealEconomics(curriculum, trajectoryFor(path));
      expect(economics.yearOneK, path.where).toBeGreaterThan(0);
      expect(economics.yearOneK, path.where).toBeLessThanOrEqual(economics.runRateK);
      expect(economics.threeYearK, path.where).toBeGreaterThan(economics.yearOneK);
      expect(formatMoneyK(economics.yearOneK), path.where).toMatch(/^A\$\d+(\.\d)?[kM]$/);
      const scenario = scenarioFor(curriculum, path.clusterId, path.verticalId, path.seatId);
      expect(economics.volumeHolder, path.where).toBe(scenario.consumption_profile.reveals.forecast.speaker);
    }
  });

  it('reconciles the reviewers\' banking figures: A$336k Year 1, A$2.4M over three years', () => {
    const banking = allPaths(curriculum).find((path) => path.clusterId === 'foundation_models' && path.verticalId === 'banking_fsi' && !path.seatId)!;
    const economics = dealEconomics(curriculum, trajectoryFor(banking));
    expect(economics.yearOneK).toBe(336);
    expect(formatMoneyK(economics.threeYearK)).toBe('A$2.4M');
  });

  it('the money line says Simulated once sized, and names who holds the volume before', () => {
    const economics = dealEconomics(curriculum, trajectoryFor(allPaths(curriculum)[0]!));
    expect(moneyLine(economics, true, curriculum.room.economics)).toMatch(/^A\$.+ Year 1 · Simulated$/);
    expect(moneyLine(economics, false, curriculum.room.economics, 'Gemma')).toContain('Gemma holds the volume');
  });
});

describe('the deal desk replaces the floor and the percentages (Round 14, T2, T3)', () => {
  const economics = dealEconomics(curriculum, trajectoryFor(allPaths(curriculum)[0]!));
  const words = curriculum.room.deal_desk;

  it('one deterministic line: approved at Year 1, not sized, no next step, or on hold after a walk-out', () => {
    expect(deskLine(economics, { passed: true, sized: true, walkedOutBy: null }, words)).toBe(`Approved at ${formatMoneyK(economics.yearOneK)} Year 1`);
    expect(deskLine(economics, { passed: true, sized: false, walkedOutBy: null }, words)).toBe(words.unsized);
    expect(deskLine(economics, { passed: false, sized: true, walkedOutBy: null }, words)).toBe(words.none);
    expect(deskLine(economics, { passed: false, sized: true, walkedOutBy: 'Gemma' }, words)).toContain('Gemma walked out');
  });

  it('the screens draw it: debrief desk line, Deal card money, drawer money line; no floor, no "Sim ·", no percent in the huddle', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain('data-deal-desk');
    expect(room).toContain('deskLine(');
    expect(room).not.toMatch(/core_gate_pass_min\}%/);
    expect(read('src/components/deal-card.tsx')).toContain('data-deal-money');
    expect(read('src/components/reveal/deal-sheet.tsx')).toContain('data-money-line');
    for (const file of walk(join(ROOT, 'src'))) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(/deriveLiveFloorPct|deriveDealValueLabel|Sim ·|% floor|ACV floor/);
    }
    expect(existsSync(join(ROOT, 'src/lib/deal-economics.ts'))).toBe(true);
  });
});

describe('a walk-out reads as a walk-out (Round 14, A-014)', () => {
  it('the bar stops where the meeting ended and never fills to the end', () => {
    const path = allPaths(curriculum).find((candidate) => candidate.clusterId === 'foundation_models' && candidate.verticalId === 'banking_fsi' && !candidate.seatId)!;
    const { rc, state } = setUpRoom(curriculum, { clusterId: path.clusterId, verticalId: path.verticalId, tier: 1, mode: 'drill', drillIndex: 2 });
    let rs: RoomState = state;
    for (let step = 0; step < 80 && !roomDone(rs); step += 1) {
      const beat = currentBeat(rc, rs)!;
      rs = chooseMove(rc, rs, beat.moves.findIndex((move) => move.kind === 'trap')).state;
    }
    expect(rs.walkedOut).toBe(true);
    const { value, max } = roomProgress(rs);
    expect(value).toBeLessThan(max);
    expect(read('src/components/room-session.tsx')).toContain("tone={view.walkedOut");
  });
});

describe('the signing limit is deal state, and the stages can fall back (Round 14, W2)', () => {
  it('every scenario names who signs above the limit in the economic buyer\'s own words', () => {
    let limits = 0;
    for (const scenario of Object.values(curriculum.scenarios)) {
      const line = scenario.deal.buyer_reveals.economic_buyer!.verbatim.toLowerCase();
      expect(line, scenario.id).toContain(scenario.consumption_profile.co_signer.toLowerCase());
      if (scenario.consumption_profile.signing_limit_k !== undefined) limits += 1;
    }
    expect(limits).toBeGreaterThanOrEqual(60);
  });

  it('the banking deal passes Jisoo\'s one million over three years, so the desk names the CFO', () => {
    const banking = allPaths(curriculum).find((path) => path.clusterId === 'foundation_models' && path.verticalId === 'banking_fsi' && !path.seatId)!;
    const economics = dealEconomics(curriculum, trajectoryFor(banking));
    expect(economics).toMatchObject({ signingLimitK: 1000, coSigner: 'CFO', overLimit: true });
    expect(deskLine(economics, { passed: true, sized: true, signerKnown: true, walkedOutBy: null }, curriculum.room.deal_desk)).toBe('Approved at A$336k Year 1 · CFO signs the 3-year A$2.4M');
    expect(read('src/components/deal-card.tsx')).toContain('words.signs');
  });

  it('five stages stay the buying ladder, and the front door uses them without dollar bands', () => {
    expect(curriculum.room.forecast.stages).toEqual(['Discovery', 'Validation', 'Business case', 'Procurement', 'Closed won']);
    const home = read('src/app/page.tsx');
    // The five cards left the homepage for the four-beat loop. The stage names still label the hero's proof meter.
    expect(home).toContain('curriculum.room.forecast.stages');
    expect(read('src/components/home/deal-tension.tsx')).toContain('id="pressure"');
    expect(home).not.toContain('acv_band');
  });
});

describe('between meetings and on paper (Round 14, W3)', () => {
  const banking = () => {
    const path = allPaths(curriculum).find((candidate) => candidate.clusterId === 'foundation_models' && candidate.verticalId === 'banking_fsi' && !candidate.seatId)!;
    return dealEconomics(curriculum, trajectoryFor(path));
  };

  it('the champion\'s note comes from deal state: a slip, a co-signer, or what Year 1 buys; nothing new, no note', () => {
    const economics = banking();
    const words = curriculum.room.champion_note;
    expect(championNote(economics, { slippedBy: 'Gemma', sized: true, signerKnown: true, beforeProcurement: true }, words)).toContain('Gemma wants the next step in writing');
    expect(championNote(economics, { slippedBy: null, sized: true, signerKnown: true, beforeProcurement: true }, words)).toContain('The CFO will want the 3-year A$2.4M view');
    expect(championNote(economics, { slippedBy: null, sized: true, signerKnown: false, beforeProcurement: true }, words)).toContain('A$336k in Year 1');
    expect(championNote(economics, { slippedBy: null, sized: false, signerKnown: false, beforeProcurement: true }, words)).toBeNull();
    expect(read('src/components/deal-card.tsx')).toContain('data-champion-note');
  });

  it('catch the row: every path\'s cost sheet has three rows and exactly one Finance would send back', () => {
    for (const path of allPaths(curriculum)) {
      const economics = dealEconomics(curriculum, trajectoryFor(path));
      const sheet = costSheet(economics, 'Jisoo', curriculum.room.cost_sheet);
      expect(sheet.rows, path.where).toHaveLength(3);
      expect([1, 2], path.where).toContain(sheet.wrong);
      expect(sheet.why.length, path.where).toBeGreaterThan(10);
    }
    const sheet = costSheet(banking(), 'Jisoo', curriculum.room.cost_sheet);
    expect(sheet.rows[2]!.value).toBe('A$2.4M · Jisoo signs');
    expect(sheet.why).toBe('Above A$1M, the CFO signs, not Jisoo.');
    expect(read('src/components/reveal/huddle.tsx')).toContain('data-cost-sheet');
  });

  it('the squeeze asks past the desk band and offers a term trade inside it; the follow-up carries the Year 1 figure', () => {
    const hold = read('src/components/reveal/hold-the-line.tsx');
    expect(hold).toContain("choice: 'traded'");
    expect(curriculum.room.pushback.trade).toContain('3-year term');
    expect(read('src/lib/follow-up.ts')).toContain('money');
    expect(read('src/components/room-session.tsx')).toContain('data-follow-up-money');
  });
});
