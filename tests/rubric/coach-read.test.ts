import { describe, expect, it } from 'vitest';
import { coachRead } from '../../src/lib/coach-read';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { TIERS, type SignalId } from '../../src/lib/curriculum/ids';
import { chooseMove, currentBeat, roomDone, setUpRoom, type MoveKind } from '../../src/lib/deal-room';
import { sessionMisses } from '../../src/components/room/meeting';
import { allPaths, type PathKey } from '../../src/lib/paths';
import { roomSource } from '../helpers/room';

/**
 * The debrief coaches (rigor audit 2026-12-21, wave 4): did I win, why, and what next, in one order and without
 * scrolling on a laptop. Every path is played won and lost, and each read must name something that really happened.
 */
const curriculum = loadCurriculum();

function play(path: PathKey, tier: 1 | 2 | 3 | 4, drillIndex: number, pick: (turn: number) => MoveKind) {
  const setup = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
  let room = setup.state;
  let turn = 0;
  while (!roomDone(room)) {
    const kind = pick(turn);
    room = chooseMove(setup.rc, room, Math.max(0, currentBeat(setup.rc, room)!.moves.findIndex((move) => move.kind === kind))).state;
    turn += 1;
  }
  const targets = room.sim.targetSignals as SignalId[];
  const won = new Set(targets.filter((signal) => room.sim.bindings[signal]?.bars === 4));
  const missedBeats = sessionMisses(room.picks, '', true).map((miss) => miss.beatId);
  return { room, input: { walkedOut: room.walkedOut, picks: room.picks, transcript: room.sim.turns, targets, won, needs: [], upcoming: [], missedBeats } };
}

describe('the coach read', () => {
  it('gives every failure mode one instruction for next time', () => {
    const modes = Object.values(curriculum.failureModes);
    expect(modes.length).toBe(36);
    expect(new Set(modes.map((mode) => mode.next_time)).size).toBe(36);
    for (const mode of modes) {
      expect(mode.next_time, mode.id).toMatch(/^[A-Z].*\.$/);
      expect(mode.next_time, mode.id).not.toMatch(/^(You|Do not|Don't|Never)\b/);
      expect(mode.next_time.split(' ').length, mode.id).toBeLessThanOrEqual(16);
    }
  });

  it('answers why and what next after every meeting, won or lost, on every path', () => {
    for (const path of allPaths(curriculum)) {
      for (const tier of TIERS) {
        for (const drillIndex of [0, 1, 2]) {
          const where = `${path.where} T${tier}D${drillIndex + 1}`;
          const win = play(path, tier, drillIndex, () => 'elite');
          const earned = coachRead(curriculum, { ...win.input, passed: true })!;
          // A win credits a strong move that proved something the meeting came for.
          const credited = win.room.picks.find((pick) => pick.text === earned.move)!;
          expect(credited.kind, where).toBe('elite');
          expect(credited.provenBy, where).toBeTruthy();
          const loss = play(path, tier, drillIndex, (turn) => (turn % 2 ? 'weak' : 'trap'));
          const turned = coachRead(curriculum, { ...loss.input, passed: false })!;
          // A loss names the learner's own weak move, and who will raise it again.
          expect(loss.room.picks.find((pick) => pick.text === turned.move)!.kind, where).not.toBe('elite');
          for (const read of [earned, turned]) {
            expect(read.heard.length, where).toBeGreaterThan(0);
            expect(read.by.length, where).toBeGreaterThan(0);
            expect(read.next, where).toMatch(/^\S.*\.$/);
            expect(read.next.length, where).toBeLessThanOrEqual(130);
          }
          expect(earned.returnsWith, where).toBeNull();
        }
      }
    }
  }, 60_000);

  it('teaches the trade when a price was given away, and names who brings a miss back', () => {
    const path = allPaths(curriculum)[0]!;
    const win = play(path, 1, 0, () => 'elite');
    expect(coachRead(curriculum, { ...win.input, passed: true, price: { answer: 'conceded', pct: 22 } })!.next).toBe(curriculum.room.coach.conceded);
    const loss = play(path, 1, 0, () => 'weak');
    expect(coachRead(curriculum, { ...loss.input, passed: false })!.returnsWith).toBeTruthy();
  });

  it('keeps one order: result, what moved, the read, the next meeting, then the folded record', () => {
    const room = roomSource();
    const body = room.slice(room.indexOf('<section data-debrief=""'), room.indexOf('function transitionOf'));
    const order = ['<DebriefHeader', 'data-debrief-delta', 'data-coach-read', 'data-next-meeting', 'data-debrief-cta', 'data-meeting-record'];
    const at = order.map((mark) => body.indexOf(mark));
    expect(at.every((index) => index >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    for (const folded of ['<DealBoard', '<FollowUpCard', 'data-challenge-share', '<WonLine', 'data-room-line', 'row.quote']) {
      expect(body.indexOf(folded), folded).toBeGreaterThan(body.indexOf('data-meeting-record'));
    }
  });
});
