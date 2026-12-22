import { describe, expect, it } from 'vitest';
import { loadCurriculum, type Curriculum } from '../../src/lib/curriculum/load';
import { CASE_VERTICAL_IDS, CLUSTER_IDS, TIERS, VERTICAL_IDS, type ClusterId, type Interrupt, type Tier, type VerticalId } from '../../src/lib/curriculum/schema';
import { trajectoryId } from '../../src/lib/composer';
import { chooseMove, currentBeat, firstPickScore, pressureFor, roomDone, roomProgress, setUpRoom, silentCoSigner, splitSentences, type MoveKind, type RoomContext, type RoomState } from '../../src/lib/deal-room';
import { nextStep, pathFor } from '../../src/lib/path';
import { addOrActivateTrajectory, drillKey, emptyAppState } from '../../src/lib/store';
import { allPaths, allSessions } from '../../src/lib/paths';

/**
 * The game-design gate (docs/game-design-rubric.md). The ten lenses from the 2026-11-29 rubric
 * review, turned into checks that give the same answer on every run. Each block names its lens.
 * Write content to pass it; never loosen it to fit content.
 */
const curriculum = loadCurriculum();

type Session = { where: string; clusterId: ClusterId; verticalId: VerticalId; seatId?: string; tier: Tier; drillIndex: number };
/** Every session on every path, company paths included, so each company is held to every lens. */
const SESSIONS: Session[] = allSessions(curriculum);

function pickIndex(rc: RoomContext, rs: RoomState, kind: MoveKind): number {
  const moves = currentBeat(rc, rs)!.moves;
  const index = moves.findIndex((move) => move.kind === kind);
  return index >= 0 ? index : moves.findIndex((move) => move.kind === 'elite');
}

/** The drill that brings this pillar's curveball, and the one that brings the deal's hard stop: each deal picks its own (wave 6). */
const cutsIn = (session: (typeof SESSIONS)[number], from: Curriculum = curriculum) => pressureFor(from, session).interrupt === session.drillIndex;
/** Meeting 10 where the second signer has no other voice: their question takes the pressure slot. */
const signsSecond = (session: (typeof SESSIONS)[number], from: Curriculum = curriculum) => session.tier === 4 && session.drillIndex === 0 && silentCoSigner(from, session) !== null;
const stopsHard = (session: (typeof SESSIONS)[number], from: Curriculum = curriculum) => pressureFor(from, session).hardStop === session.drillIndex;

describe('feedback parity (Koster, hard gate)', () => {
  it('answers every pick on every path with a verdict, a reason, what the buyer heard or the failure, and a posture', () => {
    const kinds: MoveKind[] = ['weak', 'elite', 'trap', 'elite'];
    for (const session of SESSIONS) {
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      let rs = state;
      for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
        const { state: next, outcome } = chooseMove(rc, rs, pickIndex(rc, rs, kinds[step % kinds.length]!));
        const where = `${session.where}, pick ${step + 1}`;
        expect(outcome.verdict, where).toBeTruthy();
        expect(Boolean(outcome.heard?.thought || outcome.failure?.lesson || outcome.why), `${where}: no reason given`).toBe(true);
        if (outcome.kind !== 'elite') expect(Boolean(outcome.heard?.thought || outcome.failure), `${where}: a miss must say what the buyer heard`).toBe(true);
        expect(outcome.posture, where).toBeTruthy();
        rs = next;
      }
    }
  });
});

describe('interesting decisions (Meier, hard gate): no form tell', () => {
  /** The elite move's place by length among a beat's options: 0 is the shortest. */
  const rankOf = (moves: { kind: MoveKind; text: string }[]) => {
    const elite = moves.find((move) => move.kind === 'elite')!.text.length;
    return { rank: moves.filter((move) => move.kind !== 'elite' && move.text.length < elite).length, size: moves.length };
  };

  it('never makes the elite move the only question, and keeps every option within 2x the length of the others', () => {
    for (const session of SESSIONS) {
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      let rs = state;
      while (!roomDone(rs)) {
        const beat = currentBeat(rc, rs)!;
        const where = `${session.where} ${beat.id}`;
        const elite = beat.moves.find((move) => move.kind === 'elite')!;
        if (elite.text.includes('?')) expect(beat.moves.filter((move) => move.text.includes('?')).length, `${where}: "${elite.text}" is the only question`).toBeGreaterThan(1);
        const lengths = beat.moves.map((move) => move.text.length);
        expect(Math.max(...lengths) / Math.min(...lengths), `${where}: ${beat.moves.map((move) => move.text).join(' | ')}`).toBeLessThanOrEqual(2);
        rs = chooseMove(rc, rs, pickIndex(rc, rs, 'elite')).state;
      }
    }
  });

  it('lets no length rule (longest, shortest or in between) find the elite move in more than half the beats of any path', () => {
    for (const { clusterId, verticalId, seatId, where } of allPaths(curriculum)) {
      {
        const counts = new Map<string, number>();
        let beats = 0;
        for (const tier of TIERS) {
          for (const drillIndex of [0, 1, 2]) {
            const { rc, state } = setUpRoom(curriculum, { clusterId, verticalId, seatId, tier, mode: 'drill', drillIndex });
            let rs = state;
            while (!roomDone(rs)) {
              const { rank, size } = rankOf(currentBeat(rc, rs)!.moves);
              const rule = rank === 0 ? 'shortest' : rank === size - 1 ? 'longest' : `middle ${rank} of ${size}`;
              counts.set(rule, (counts.get(rule) ?? 0) + 1);
              beats += 1;
              rs = chooseMove(rc, rs, pickIndex(rc, rs, 'elite')).state;
            }
          }
        }
        for (const [rule, count] of counts) {
          expect(Math.round((100 * count) / beats), `${where}: "pick the ${rule}" finds the elite move`).toBeLessThanOrEqual(50);
        }
      }
    }
  });
});

describe('heuristic invalidation (Koster)', () => {
  it('never offers the same winning line in two pillars of a path, so an early habit cannot carry a later pillar', () => {
    for (const { clusterId, verticalId, seatId, where } of allPaths(curriculum)) {
      {
        const pillarOf = new Map<string, Tier>();
        // Objections raised earlier in the deal are spent, as in the app.
        const heard: string[] = [];
        for (const tier of TIERS) {
          for (const drillIndex of [0, 1, 2]) {
            const { rc, state } = setUpRoom(curriculum, { clusterId, verticalId, seatId, tier, mode: 'drill', drillIndex, heardObjections: [...heard] });
            let rs = state;
            while (!roomDone(rs)) {
              if (rs.objection && !heard.includes(rs.objection)) heard.push(rs.objection);
              const elite = currentBeat(rc, rs)!.moves.find((move) => move.kind === 'elite')!.text;
              const earlier = pillarOf.get(elite);
              if (earlier !== undefined) expect(earlier, `${where}: "${elite}" wins in Pillar 0${earlier} and again in Pillar 0${tier}`).toBe(tier);
              pillarOf.set(elite, tier);
              rs = chooseMove(rc, rs, pickIndex(rc, rs, 'elite')).state;
            }
          }
        }
      }
    }
  });
});

describe('the twist beat on every path (Schell, Miyamoto)', () => {
  const wordCount = (text: string) => text.trim().split(/\s+/).length;

  it('gives every path a written interrupt for every pillar, each line its own, short and plain', () => {
    // Every account, play scenarios included: a company on its own play's account meets that account's people.
    // A case industry's account plays only through its company arc, so its interrupts live under the arc id.
    const caseScenario = (id: string) => (CASE_VERTICAL_IDS as readonly string[]).includes(curriculum.scenarios[id]!.vertical_id);
    const ids = [...Object.keys(curriculum.scenarios).filter((id) => !caseScenario(id)), ...Object.values(curriculum.arcs).filter((arc) => arc.seat).map((arc) => arc.id)];
    for (const id of ids) {
      {
        const pillars = curriculum.interrupts[id];
        expect(pillars, `${id} has no interrupts`).toBeDefined();
        const seen = new Set<string>();
        for (const tier of TIERS) {
          const interrupt = pillars![String(tier) as '1' | '2' | '3' | '4'];
          const lines = [interrupt.line, ...Object.values(interrupt.moves), ...Object.values(interrupt.replies), ...Object.values(interrupt.heard), interrupt.why];
          for (const line of lines) {
            expect(seen.has(line), `${id}: "${line}" is used twice`).toBe(false);
            seen.add(line);
            expect(/!|—/.test(line), `${id}: "${line}"`).toBe(false);
            expect(wordCount(line), `${id}: "${line}"`).toBeLessThanOrEqual(35);
          }
          for (const heard of Object.values(interrupt.heard)) expect(wordCount(heard), `${id}: "${heard}"`).toBeLessThanOrEqual(12);
        }
      }
    }
  });

  it('plays the interrupt in one drill of every pillar on every path, from someone other than the last speaker', () => {
    for (const session of SESSIONS.filter((session) => cutsIn(session))) {
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      let rs = state;
      while (!roomDone(rs)) rs = chooseMove(rc, rs, pickIndex(rc, rs, 'elite')).state;
      const at = rs.sim.turns.findIndex((turn) => turn.interrupt);
      expect(at, `${session.where}: no interrupt`).toBeGreaterThan(0);
      const before = rs.sim.turns.slice(0, at).reverse().find((turn) => turn.speaker === 'buyer');
      expect(before?.speakerRole, `${session.where}: the interrupt comes from the person already speaking`).not.toBe(rs.sim.turns[at]!.speakerRole);
    }
  });
});

describe('catch the line (listening, zero typing)', () => {
  const all = Object.entries(curriculum.interrupts).flatMap(([id, pillars]) => Object.entries(pillars).map(([tier, interrupt]) => ({ where: `${id} P${tier}`, interrupt })));

  it('gives every interrupt one risky sentence among real alternatives', () => {
    for (const { where, interrupt } of all) {
      const sentences = splitSentences(interrupt.line);
      expect(sentences.length, `${where}: needs a decoy sentence`).toBeGreaterThanOrEqual(2);
      expect(sentences.filter((sentence) => sentence === interrupt.catch).length, `${where}: catch must be one sentence of the line`).toBe(1);
      // A filler sentence ("Sorry to cut in.") is no decoy: every option carries a claim.
      for (const sentence of sentences) expect(sentence.split(/\s+/).length, `${where}: "${sentence}" is filler`).toBeGreaterThanOrEqual(3);
    }
  });

  it('never gives the risky sentence away by position or length', () => {
    const share = (hit: (sentences: string[], at: number) => boolean) =>
      all.filter(({ interrupt }) => {
        const sentences = splitSentences(interrupt.line);
        return hit(sentences, sentences.indexOf(interrupt.catch));
      }).length / all.length;
    expect(share((_, at) => at === 0), 'first sentence').toBeLessThanOrEqual(0.6);
    expect(share((sentences, at) => at === sentences.length - 1), 'last sentence').toBeLessThanOrEqual(0.6);
    expect(share((sentences, at) => sentences[at]!.length === Math.max(...sentences.map((sentence) => sentence.length))), 'longest sentence').toBeLessThanOrEqual(0.6);
  });

  it('offers the catch on the interrupt beat of every path', () => {
    for (const session of SESSIONS.filter((session) => cutsIn(session))) {
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      let rs = state;
      let found = false;
      while (!roomDone(rs) && !found) {
        const beat = currentBeat(rc, rs)!;
        if (beat.kind === 'interrupt') {
          expect(beat.catchLine?.risk, session.where).toBeGreaterThanOrEqual(0);
          found = true;
        } else rs = chooseMove(rc, rs, pickIndex(rc, rs, 'elite')).state;
      }
      expect(found, `${session.where}: no interrupt beat`).toBe(true);
    }
  });
});

describe('legible, player-caused failure (Wright, hard gate)', () => {
  it('loses the room to repeated traps on every path, and the debrief can name the move that lost it', () => {
    for (const session of SESSIONS) {
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      let rs = state;
      while (!roomDone(rs)) rs = chooseMove(rc, rs, pickIndex(rc, rs, 'trap')).state;
      expect(rs.walkedOut, `${session.where}: three traps must cost the room`).toBe(true);
      expect(rs.picks.filter((pick) => pick.kind === 'trap').length, session.where).toBeLessThanOrEqual(3);
      expect(rs.picks.at(-1)?.kind, session.where).not.toBe('elite');
    }
  });

  it('never fails a room for one soft move: a single weak rep still passes', () => {
    for (const session of SESSIONS) {
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      let rs = state;
      let slipped = false;
      while (!roomDone(rs)) {
        const beat = currentBeat(rc, rs)!;
        const kind: MoveKind = !slipped && beat.kind === 'rep' ? 'weak' : 'elite';
        slipped ||= kind === 'weak';
        rs = chooseMove(rc, rs, pickIndex(rc, rs, kind)).state;
      }
      expect(firstPickScore(rs), session.where).toBeGreaterThanOrEqual(curriculum.rubrics[session.tier].core_gate_pass_min);
    }
  });
});

describe('one more turn (Meier)', () => {
  it('names the next step after every step of the course on every path, until the final review', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const id = trajectoryId(clusterId, verticalId);
        let state = { ...addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []), lessonsDone: [clusterId] };
        const seen: string[] = [];
        for (let step = 0; step < 40; step += 1) {
          const trajectory = state.trajectories[0]!;
          const next = nextStep(pathFor(curriculum, state, trajectory));
          if (!next) break;
          expect(seen, `${id}: "${next.title}" came up twice`).not.toContain(next.href);
          seen.push(next.href);
          // Pass the step the learner was sent to.
          const drill = /^\/room\/(\d)\/drill-(\d)$/.exec(next.href);
          const recap = /^\/recap\/(\d)$/.exec(next.href);
          const concept = /^\/concept\/(\d)$/.exec(next.href);
          state = {
            ...state,
            conceptsDone: concept ? [...(state.conceptsDone ?? []), `${trajectory.id}:${concept[1]}`] : state.conceptsDone,
            trajectories: state.trajectories.map((candidate) => ({
              ...candidate,
              drills: drill ? { ...candidate.drills, [drillKey(Number(drill[1]) as Tier, `d${drill[2]}`)]: { passed: true, bestScore: 90, credited: false } } : candidate.drills,
              boss: recap ? { ...candidate.boss, [recap[1]!]: { passed: true, bestScore: 100 } } : candidate.boss,
              ...(next.href === '/review' ? { finalReview: { passed: true, score: 100 } } : {})
            }))
          } as typeof state;
        }
        expect(seen.at(-1), id).toBe('/review');
        expect(seen.filter((href) => href.startsWith('/room/')).length, id).toBe(12);
      }
    }
  });
});

/** A copy of the curriculum with one written interrupt per pillar on every path, so the engine is tested before the content lands. */
function withFixtureInterrupts(base: Curriculum): Curriculum {
  const make = (path: string, tier: Tier): Interrupt => ({
    speaker: 'Fixture Auditor',
    line: `Fixture line ${path} ${tier}: the board moved the deadline up a quarter. Budget is fine.`,
    catch: `Fixture line ${path} ${tier}: the board moved the deadline up a quarter.`,
    moves: {
      elite: `Fixture elite ${path} ${tier}: what changes for you if the date moves?`,
      weak: `Fixture weak ${path} ${tier}: we can probably make the earlier date work.`,
      trap: `Fixture trap ${path} ${tier}: then let us skip the security review.`
    },
    replies: {
      elite: `Fixture reply elite ${path} ${tier}: the audit window closes in March.`,
      weak: `Fixture reply weak ${path} ${tier}: probably is not a plan.`,
      trap: `Fixture reply trap ${path} ${tier}: nobody skips security here.`
    },
    heard: { elite: 'They asked what the new date breaks.', weak: 'They will say yes to anything.', trap: 'They want to cut corners.' },
    why: 'Find out what the new date breaks before you promise it.',
    failures: { weak: 'over_promise', trap: 'dodge_governance' }
  });
  const interrupts = Object.fromEntries(
    // Every account, play scenarios included.
    Object.keys(base.scenarios).map((path) => [path, { '1': make(path, 1), '2': make(path, 2), '3': make(path, 3), '4': make(path, 4) }])
  );
  return { ...base, interrupts };
}

describe('interest curve and the twist beat (Schell, Miyamoto)', () => {
  const fixture = withFixtureInterrupts(curriculum);

  it('cuts in once in every pillar, in the drill the deal picks, past the midpoint, never on the first or last beat', () => {
    for (const session of SESSIONS) {
      for (const strategy of ['elite', 'weak', 'trap'] as MoveKind[]) {
        const { rc, state } = setUpRoom(fixture, { ...session, mode: 'drill' });
        expect(Boolean(rc.interrupt), session.where).toBe(cutsIn(session, fixture) || stopsHard(session, fixture) || signsSecond(session, fixture));
        let rs = state;
        let firedAt: { value: number; max: number } | null = null;
        let picks = 0;
        while (!roomDone(rs)) {
          const beat = currentBeat(rc, rs)!;
          if (beat.kind === 'interrupt' && !firedAt) firedAt = roomProgress(rs);
          // Play the strategy on the interrupt and elite elsewhere, so the room reaches it.
          rs = chooseMove(rc, rs, pickIndex(rc, rs, beat.kind === 'interrupt' ? strategy : 'elite')).state;
          picks += 1;
        }
        const cuts = rs.sim.turns.filter((turn) => turn.interrupt);
        if (stopsHard(session, fixture) || signsSecond(session, fixture)) continue;
        if (!cutsIn(session, fixture)) {
          expect(cuts.length, session.where).toBe(0);
          continue;
        }
        const where = `${session.where} (${strategy})`;
        expect(cuts.length, where).toBe(1);
        expect(firedAt, where).not.toBeNull();
        expect(firedAt!.value, `${where}: too early`).toBeGreaterThanOrEqual(1);
        expect(firedAt!.value * 2, `${where}: before the midpoint`).toBeGreaterThanOrEqual(firedAt!.max);
        expect(firedAt!.value, `${where}: after the last beat`).toBeLessThan(firedAt!.max);
        // The person who cut in answers the move, and the meeting goes on with a fresh buyer line.
        const at = rs.sim.turns.findIndex((turn) => turn.interrupt);
        expect(rs.sim.turns[at + 1]?.speaker, where).toBe('learner');
        expect(rs.sim.turns[at + 2]?.speakerRole, where).toBe('Fixture Auditor');
        const contents = rs.sim.turns.map((turn) => turn.content);
        expect(contents.filter((line, index) => contents.indexOf(line) !== index), `${where}: repeated lines`).toEqual([]);
        expect(rs.picks.filter((pick) => pick.beatKind === 'interrupt').length, where).toBe(1);
        expect(picks, where).toBe(rs.picks.length);
      }
    }
  });

  it('counts the interrupt as a move the meeting offered, so a miss on it costs the score', () => {
    const session = SESSIONS.find((candidate) => cutsIn(candidate, fixture) && candidate.clusterId === 'compute_infra')!;
    const play = (kind: MoveKind) => {
      const { rc, state } = setUpRoom(fixture, { ...session, mode: 'drill' });
      let rs = state;
      while (!roomDone(rs)) rs = chooseMove(rc, rs, pickIndex(rc, rs, currentBeat(rc, rs)!.kind === 'interrupt' ? kind : 'elite')).state;
      return firstPickScore(rs);
    };
    expect(play('elite')).toBe(100);
    expect(play('weak')).toBeLessThan(100);
  });
});
