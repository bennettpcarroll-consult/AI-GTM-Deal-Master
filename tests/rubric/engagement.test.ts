import { describe, expect, it } from 'vitest';
import { allPaths } from '../../src/lib/paths';
import { loadCompetition, seatsFor, seatVerticals } from '../../src/lib/competition';
import { hiddenCells } from '../../src/lib/plays';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS } from '../../src/lib/curriculum/schema';
import { bots, playBot, playLearner } from './tell-bots';
import { challengeHref, readChallenge } from '../../src/lib/challenge';
import { carryFrom, chooseMove, committeeSeats, seated, currentBeat, meetingSpeakers, postureFor, roomDone, seatSpeaks, setUpRoom, whoIsNext, type MoveKind } from '../../src/lib/deal-room';
import { castLookup } from '../../src/lib/role-archetypes';

/**
 * Engagement gates from QA round 4 (2026-12-01, docs/qa/2026-12-01-round-4.md). Themes T15 to T21: text load,
 * sameness, dead moments, tells, invisible state, no pull and empty rewards. Each gate would have failed on the
 * build the reviewers played.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);

function play(input: Parameters<typeof setUpRoom>[1], pick: (step: number) => MoveKind, onStep?: (info: { by?: string; kind: MoveKind; posture: string; heard?: string }) => void) {
  const { rc, state } = setUpRoom(curriculum, input);
  let rs = state;
  for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
    const beat = currentBeat(rc, rs)!;
    const want = pick(step);
    const index = Math.max(0, beat.moves.findIndex((move) => move.kind === want));
    const { state: next, outcome } = chooseMove(rc, rs, index);
    onStep?.({ by: outcome.heard?.by, kind: beat.moves[index]!.kind, posture: outcome.posture, heard: outcome.heard?.thought });
    rs = next;
  }
  return rs;
}

describe('T19 posture that bites', () => {
  it('turns the person a miss answered Guarded or worse, on every path and pillar', () => {
    for (const path of paths) {
      for (const tier of TIERS) {
        for (const drillIndex of [0, 1, 2]) {
          play({ ...path, tier, mode: 'drill', drillIndex }, (step) => (step % 3 === 1 ? 'trap' : step % 3 === 2 ? 'weak' : 'elite'), ({ kind, posture, by }) => {
            if (kind !== 'elite') expect(['guarded', 'checking_out', 'gone'], `${path.clusterId} x ${path.verticalId} ${path.seatId ?? ''} P${tier} D${drillIndex + 1} (${by})`).toContain(posture);
          });
        }
      }
    }
  });

  it('wins a cooled person back with a strong move', () => {
    const rs = play({ ...paths[0]!, tier: 1, mode: 'drill', drillIndex: 0 }, (step) => (step === 0 ? 'weak' : 'elite'));
    expect(rs.cold ?? []).toHaveLength(0);
    expect(postureFor(rs, undefined)).not.toBe('gone');
  });
});

describe('T16 and T18 a retry tests the skill, not memory', () => {
  it('turns the option order of every beat on a retry', () => {
    for (const path of paths) {
      const first = setUpRoom(curriculum, { ...path, tier: 1, mode: 'drill', drillIndex: 0 });
      const retry = setUpRoom(curriculum, { ...path, tier: 1, mode: 'drill', drillIndex: 0, attempt: 1 });
      const a = currentBeat(first.rc, first.state)!.moves.map((move) => move.text);
      const b = currentBeat(retry.rc, retry.state)!.moves.map((move) => move.text);
      expect(b, `${path.clusterId} x ${path.verticalId} ${path.seatId ?? ''}`).not.toEqual(a);
      expect([...b].sort()).toEqual([...a].sort());
    }
  });
});

describe('T16 what the buyer heard is said once', () => {
  it('never shows the same "hears" line twice in one meeting', () => {
    for (const path of paths) {
      for (const tier of TIERS) {
        for (const drillIndex of [0, 1, 2]) {
          const seen = new Set<string>();
          play({ ...path, tier, mode: 'drill', drillIndex }, (step) => (['elite', 'weak', 'elite', 'trap'] as MoveKind[])[step % 4]!, ({ heard }) => {
            if (!heard) return;
            expect(seen.has(heard), `${path.clusterId} x ${path.verticalId} P${tier} D${drillIndex + 1}: "${heard}"`).toBe(false);
            seen.add(heard);
          });
        }
      }
    }
  });
});

describe('teaches the right lesson', () => {
  it('never tags a twist-beat trap "pitching too early": the person cutting in has just named the problem (A-405)', () => {
    for (const [path, pillars] of Object.entries(curriculum.interrupts)) {
      for (const [tier, interrupt] of Object.entries(pillars ?? {})) expect(interrupt?.failures.trap, `${path} P${tier}`).not.toBe('early_pitch');
    }
  });

  it('asks one briefing question whose answer is not copied from the cards (A-417)', () => {
    for (const id of CLUSTER_IDS) {
      const { lesson } = curriculum.clusters[id];
      expect(lesson.quiz).toHaveLength(1);
      const answer = lesson.quiz[0]!.options[lesson.quiz[0]!.answer]!.toLowerCase();
      for (const card of lesson.cards) expect(card.body.toLowerCase().includes(answer), `${id}: "${answer}"`).toBe(false);
    }
  });
});

describe('T18 no more tells: the strong move is not the one that repeats the buyer', () => {
  // One sweep over every drill on every path and pillar, playing the strong move each time.
  const stop = new Set('the a an and or of to in on for with is are be we you your our i it that this what how will would can do does which who when if at by from as so not'.split(' '));
  const words = (text: string) => new Set(text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((word) => word.length > 2 && !stop.has(word)));
  let beats = 0;
  let echoWins = 0;
  let drills = 0;
  let repeatedStems = 0;
  const echoes: { text: string; evidence: boolean }[] = [];
  for (const path of paths) for (const tier of TIERS) for (const drillIndex of [0, 1, 2]) {
    const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
    let rs = state;
    const stems = new Map<string, number>();
    for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
      const beat = currentBeat(rc, rs)!;
      const last = [...rs.sim.turns].reverse().find((turn) => turn.speaker === 'buyer');
      const elite = beat.moves.findIndex((move) => move.kind === 'elite');
      if (last && beat.moves.length >= 3) {
        const heard = words(last.content);
        const scores = beat.moves.map((move) => [...words(move.text)].filter((word) => heard.has(word)).length);
        const top = Math.max(...scores);
        if (scores[elite] === top && scores.filter((score) => score === top).length === 1) echoWins += 1;
        beats += 1;
      }
      beat.moves.forEach((move, index) => {
        if (move.kind === 'elite') return;
        const stem = move.text.toLowerCase().split(/\s+/).slice(0, 3).join(' ');
        stems.set(stem, (stems.get(stem) ?? 0) + 1);
        if (move.base && move.base !== move.text && index !== elite) {
          echoes.push({ text: move.text, evidence: Boolean(chooseMove(rc, rs, index).outcome.evidence) });
        }
      });
      rs = chooseMove(rc, rs, Math.max(0, elite)).state;
    }
    drills += 1;
    if ([...stems.values()].some((count) => count > 1)) repeatedStems += 1;
  }

  it('lets word overlap with the buyer pick the strong move on at most 47% of beats (67% in round 4, 49% after it)', () => {
    expect(echoWins / beats).toBeLessThanOrEqual(0.47);
  });
  it('never opens two wrong moves in one drill the same way (ratchet: 1 of 948 drills)', () => {
    expect(drills).toBeGreaterThan(900);
    expect(repeatedStems).toBeLessThanOrEqual(1);
  });
  it('plays the buyer back on wrong moves, and a wrong move that echoes never earns proof', () => {
    expect(echoes.length).toBeGreaterThan(500);
    expect(echoes.filter((echo) => echo.evidence)).toEqual([]);
  });
  it('says the buyer back as a bare statement: no stock opener a player could learn to skip (QA round 5)', () => {
    const stock = echoes.filter(({ text }) => /^(So|Right,|Understood,|Got it:|Okay,)\s/.test(text));
    expect(stock).toEqual([]);
    expect(echoes.filter(({ text }) => /^[a-z]/.test(text))).toEqual([]);
  });
});

describe('selection 4: the next meeting remembers', () => {
  it('opens drills 2 and 3 on the last drill\'s verified proof, with anyone it left cold Guarded, on every path and pillar', () => {
    let carriedCold = 0;
    for (const path of paths) for (const tier of TIERS) {
      const drillIds = curriculum.rubrics[tier].drills.map((drill) => drill.id);
      for (const drillIndex of [1, 2]) {
        // The previous drill, played with one early miss so someone leaves it cold.
        const last = play({ ...path, tier, mode: 'drill', drillIndex: drillIndex - 1 }, (step) => (step === 1 ? 'weak' : 'elite'));
        const session = { tier, mode: 'drill', drillId: drillIds[drillIndex - 1]!, transcript: last.sim.turns, ...(last.cold?.length ? { cold: last.cold } : {}) };
        const carry = carryFrom([session], tier, drillIds, drillIndex);
        const at = `${path.clusterId}/${path.verticalId}/${path.seatId ?? '-'} pillar ${tier} drill ${drillIndex + 1}`;
        expect(carry?.quote, at).toBeDefined();
        expect(last.sim.turns.some((turn) => turn.speaker === 'buyer' && turn.reveal === 'verbatim' && turn.content.startsWith(carry!.quote!.content)), at).toBe(true);
        expect(carry!.quote!.content.split(/\s+/).length, at).toBeLessThanOrEqual(35);
        const { state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex, carry: carry! });
        for (const role of state.cold ?? []) {
          carriedCold += 1;
          expect(['guarded', 'checking_out', 'gone'], `${at} ${role}`).toContain(postureFor(state, role));
        }
      }
    }
    expect(carriedCold).toBeGreaterThan(100);
  });
  it('carries nothing into the first drill or a boss room', () => {
    const drillIds = curriculum.rubrics[1].drills.map((drill) => drill.id);
    expect(carryFrom([], 1, drillIds, 0)).toBeUndefined();
    const { state } = setUpRoom(curriculum, { ...paths[0]!, tier: 1, mode: 'boss', drillIndex: 0, carry: { cold: ['CFO'] } });
    expect(state.cold ?? []).toEqual([]);
  });
  it('ends drills 1 and 2 on who is waiting next, someone who really speaks in that meeting', () => {
    for (const path of paths) for (const tier of TIERS) for (const drillIndex of [0, 1]) {
      const next = whoIsNext(curriculum, { ...path, tier, mode: 'drill', drillIndex });
      const at = `${path.clusterId}/${path.verticalId}/${path.seatId ?? '-'} pillar ${tier} drill ${drillIndex + 1}`;
      expect(next, at).not.toBeNull();
      const room = play({ ...path, tier, mode: 'drill', drillIndex: drillIndex + 1 }, () => 'elite');
      expect(room.sim.turns.some((turn) => turn.speaker === 'buyer' && turn.speakerRole === next!.role), `${at} ${next!.role}`).toBe(true);
    }
    expect(whoIsNext(curriculum, { ...paths[0]!, tier: 1, mode: 'drill', drillIndex: 2 })).toBeNull();
  });
  it('says "joins" only for someone not at this table, and draws them as the next meeting will (Round 11, A-013, A-015)', () => {
    let joins = 0;
    for (const path of paths) for (const tier of TIERS) for (const drillIndex of [0, 1]) {
      const input = { ...path, tier, mode: 'drill' as const, drillIndex };
      const next = whoIsNext(curriculum, input)!;
      const at = `${path.clusterId}/${path.verticalId}/${path.seatId ?? '-'} pillar ${tier} drill ${drillIndex + 1}`;
      const here = setUpRoom(curriculum, input);
      // Someone the others talk about as absent has no chair here, so walking in next time is news.
      const seatedHere = seated(committeeSeats(here.rc.arc, here.payload.personas, meetingSpeakers(here.rc, here.state), here.rc.away));
      expect(seatedHere.some((seat) => seatSpeaks(seat, next.role)), `${at} ${next.role}`).toBe(!next.joins);
      if (next.joins) joins += 1;
      // The next room seats the same people from its first frame, so the face the debrief shows is the face in the huddle.
      const there = setUpRoom(curriculum, { ...input, drillIndex: drillIndex + 1 });
      const table = committeeSeats(there.rc.arc, there.payload.personas, meetingSpeakers(there.rc, there.state));
      const seed = `${path.clusterId}__${path.verticalId}`;
      expect(castLookup(table, seed)(next.role)?.src, at).toBe(castLookup(next.seats, seed)(next.role)?.src);
    }
    expect(joins).toBeGreaterThan(0);
  });
});

describe('LU-18 the cheat bots are the referee (QA round 5)', () => {
  // Drill pass rates for players who never read for meaning. Ratchets: each only goes down. Target for every bot: 5%.
  // The learner is the hard one: wrong moves come from a pool of skill lines, so a player who remembers which lines
  // were wrong still passes too many drills. Per-account wrong moves are the content job that closes it.
  const LIMITS: Record<string, number> = { echo: 0.13, longest: 0.01, shortest: 0.02, question: 0.19 };
  const all = bots(curriculum);
  for (const [name, limit] of Object.entries(LIMITS)) {
    it(`${name} bot passes at most ${Math.round(limit * 100)}% of drills`, () => {
      expect(playBot(curriculum, all[name]!).passed).toBeLessThanOrEqual(limit);
    });
  }
  it('a bot that skips "So / Got it / Right / Understood" options passes at most 9% of drills (63% before)', () => {
    const lead = /^(So |Got it|Right,|Understood)/;
    const echo = all.echo!;
    expect(playBot(curriculum, (moves, buyer) => {
      const open = moves.filter((move) => !lead.test(move.text));
      return moves.indexOf(open[echo(open, buyer)] ?? moves[0]!);
    }).passed).toBeLessThanOrEqual(0.09);
  });
  it('a player learning wrong lines by sight on one path passes at most 43% of drills (52% before)', () => {
    expect(playLearner(curriculum).passed).toBeLessThanOrEqual(0.43);
  });
});

describe('LU-19 every miss comes back (QA round 5)', () => {
  it('keeps every missed beat on every path replayable: the line, the options as seen and the strong one among them', () => {
    let missed = 0;
    for (const path of paths) for (const tier of TIERS) {
      const room = play({ ...path, tier, mode: 'drill', drillIndex: 0 }, (step) => (step % 2 === 0 ? 'weak' : 'elite'));
      for (const pick of room.picks.filter((candidate) => candidate.kind !== 'elite' && candidate.skillId)) {
        missed += 1;
        expect(pick.options?.length, pick.beatId).toBeGreaterThanOrEqual(2);
        expect(pick.options).toContain(pick.elite);
        expect(pick.options).toContain(pick.text);
        expect(pick.prompt.length).toBeGreaterThan(0);
      }
    }
    expect(missed).toBeGreaterThan(300);
  });
});

describe('LU-20 challenge links (QA round 5)', () => {
  it('opens only a path the app really plays, and carries nothing but the path, pillar and a first-time count', () => {
    const path = paths.find((candidate) => candidate.seatId)!;
    const href = challengeHref({ clusterId: path.clusterId, verticalId: path.verticalId, seatId: path.seatId!, tier: 2, firstTime: 3 });
    expect(readChallenge(curriculum, href.split('?')[1]!)).toEqual({ clusterId: path.clusterId, verticalId: path.verticalId, seatId: path.seatId, tier: 2, firstTime: 3 });
    // A case link opens the Brief first (Benney, 2026-12-06): to=brief survives the round trip, anything else is dropped.
    const caseHref = challengeHref({ clusterId: path.clusterId, verticalId: path.verticalId, seatId: path.seatId!, tier: 1, open: 'brief' });
    expect(readChallenge(curriculum, caseHref.split('?')[1]!)).toMatchObject({ open: 'brief', tier: 1 });
    expect(readChallenge(curriculum, `c=${path.clusterId}&v=${path.verticalId}&s=${path.seatId}&t=1&to=path`)).toMatchObject({ open: 'path' });
    expect(readChallenge(curriculum, `c=${path.clusterId}&v=${path.verticalId}&s=${path.seatId}&t=1&to=room`)).not.toHaveProperty('open');
    expect(readChallenge(curriculum, `c=${path.clusterId}&v=${path.verticalId}&s=made_up&t=1`)).toBeNull();
    // Every company the setup screen offers can send its deal, and one hidden there still cannot be opened by a link.
    const competition = loadCompetition();
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        for (const verticalId of seatVerticals(seat)) {
          const link = challengeHref({ clusterId, verticalId, seatId: seat.id, tier: 1 });
          expect(readChallenge(curriculum, link.split('?')[1]!), link).toMatchObject({ seatId: seat.id });
        }
      }
    }
    for (const cell of hiddenCells(competition)) {
      expect(readChallenge(curriculum, `c=${cell.clusterId}&v=${cell.verticalId}&s=${cell.seatId}&t=1`), JSON.stringify(cell)).toBeNull();
    }
    expect(readChallenge(curriculum, `c=${path.clusterId}&v=${path.verticalId}&s=${path.seatId}&t=9`)).toBeNull();
    expect(readChallenge(curriculum, `c=${path.clusterId}&v=${path.verticalId}&s=${path.seatId}&t=1&f=7`)).not.toHaveProperty('firstTime');
  });
});
