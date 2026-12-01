import { describe, expect, it } from 'vitest';
import { NAME_ONLY_LINE, loadCurriculum, signalDefinitions } from '../../src/lib/curriculum/load';
import type { SignalId } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, roomDone, setUpRoom, type MoveKind, type RoomContext, type RoomState } from '../../src/lib/deal-room';
import { allSessions } from '../../src/lib/paths';
import {
  beatForElapsed,
  countWords,
  hasBubble,
  lineOnStage,
  noteReveal,
  coachingGoal,
  planReveal,
  replyDwellMs,
  revealScales,
  skipLandsOn,
  verdictWord,
  type RevealPlan
} from '../../src/lib/reveal';
import { anchorDelta, foldCompensation, scrollCameFromUser } from '../../src/components/reveal/reveal-scroll';
import { remember, type TrackEvent } from '../../src/lib/telemetry';
import { MOTION } from '../../src/lib/tokens';
import ratchet from './qa-ratchet.json';

const curriculum = loadCurriculum();
const signals = signalDefinitions(curriculum);
const signalLabel = (id: SignalId) => signals.find((definition) => definition.id === id)?.label ?? id;
const skillLabel = (id: string) => curriculum.skills.find((skill) => skill.id === id)?.label ?? '';

function pickIndex(rc: RoomContext, rs: RoomState, kind: MoveKind): number {
  const beat = currentBeat(rc, rs);
  if (!beat) throw new Error('No beat');
  const index = beat.moves.findIndex((move) => move.kind === kind);
  return index >= 0 ? index : 0;
}

function planMove(rc: RoomContext, rs: RoomState, kind: MoveKind, opts?: { reduced?: boolean; brisk?: boolean }) {
  const beat = currentBeat(rc, rs);
  const next = chooseMove(rc, rs, pickIndex(rc, rs, kind));
  const goalBeat = currentBeat(rc, next.state);
  const plan = planReveal({
    prev: rs,
    next: next.state,
    outcome: next.outcome,
    goal: coachingGoal(goalBeat, signalLabel, skillLabel, true),
    coached: true,
    reduced: opts?.reduced ?? false,
    brisk: opts?.brisk ?? false
  });
  return { plan, next };
}

function orderOf(plan: RevealPlan, beat: RevealPlan['order'][number]): number {
  return plan.order.indexOf(beat);
}

describe('reveal: beat order', () => {
  it('plays every drill on every path in order, under the cap, with a bubble for every speaker', () => {
    let words = 0;
    let worst = '';
    for (const session of allSessions(curriculum)) {
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      let rs = state;
      for (let step = 0; step < 80 && !roomDone(rs); step += 1) {
        const beat = currentBeat(rc, rs);
        if (!beat) break;
        const where = `${session.where} ${beat.id}`;
        for (const kind of ['elite', 'weak', 'trap'] as const) {
          const planned = planMove(rc, rs, kind).plan;
          expect(planned.soundAt, where).not.toBe('commit');
          expect(planned.plannedMs, `${where} ${kind}`).toBeLessThanOrEqual(MOTION.beat.cap);
          if (planned.wordsBeforeTap > words) {
            words = planned.wordsBeforeTap;
            worst = `${where} ${kind}`;
          }
          if (kind !== 'elite') continue;
          expect(planned.plannedMs, where).toBeGreaterThan(0);
          if (planned.order.includes('reply') && planned.order.includes('read')) expect(orderOf(planned, 'reply'), where).toBeLessThan(orderOf(planned, 'read'));
          if (planned.order.includes('read') && planned.order.includes('state')) expect(orderOf(planned, 'read'), where).toBeLessThan(orderOf(planned, 'state'));
          if (planned.order.includes('state') && planned.order.includes('next')) expect(orderOf(planned, 'state'), where).toBeLessThan(orderOf(planned, 'next'));
          expect(orderOf(planned, 'commit'), where).toBe(0);
          expect(planned.order.at(-1), where).toBe('ready');
        }
        const { next } = planMove(rc, rs, 'elite');
        for (const turn of next.state.sim.turns) {
          expect(hasBubble(turn.content), `${where} ${turn.speakerRole}`).toBe(true);
          expect(turn.content.trim(), `${where} ${turn.speakerRole}`).not.toMatch(NAME_ONLY_LINE);
          expect(`${turn.speakerRole} ${turn.content}`, where).not.toMatch(/(^|\s)Daniel:\s*$/);
        }
        rs = next.state;
      }
      expect(roomDone(rs), session.where).toBe(true);
    }
    expect(words, `words before the next tap peaked at ${words} (${worst})`).toBeLessThanOrEqual(ratchet.revealWords);
    expect(ratchet.revealWords, `lock today's peak of ${words} and no higher`).toBe(words);
  });

  it('puts a miss in reply, then posture, then the sheet', () => {
    for (const session of allSessions(curriculum).filter((_, index) => index % 17 === 0)) {
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      for (const kind of ['weak', 'trap'] as const) {
        const { plan } = planMove(rc, state, kind);
        if (!plan.order.includes('reply')) continue;
        expect(orderOf(plan, 'reply'), session.where).toBeLessThan(orderOf(plan, 'state'));
        expect(orderOf(plan, 'state'), session.where).toBeLessThan(orderOf(plan, 'sheet'));
        expect(plan.soundAt).toBe('state');
        expect(skipLandsOn(plan.order)).toBe('sheet');
      }
    }
  });

  it('keeps the same order with reduced motion, and halves the requested dwell', () => {
    const { rc, state } = setUpRoom(curriculum, { ...allSessions(curriculum)[0]!, mode: 'drill' });
    const natural = planMove(rc, state, 'elite').plan;
    const reduced = planMove(rc, state, 'elite', { reduced: true }).plan;
    expect(reduced.order).toEqual(natural.order);
    expect(reduced.scales.motion).toBe(0);
    expect(revealScales(false, true).dwell).toBe(MOTION.pace.brisk);
    expect(revealScales(true, false)).toEqual({ motion: MOTION.pace.brisk, dwell: MOTION.pace.brisk });
    expect(revealScales(true, true).dwell).toBe(MOTION.pace.brisk * MOTION.pace.brisk);
    expect(reduced.plannedMs).toBeLessThanOrEqual(natural.plannedMs);
  });
});

describe('reveal: skip, dwell and verdict', () => {
  it('lands a skip on ready for a strong move, and ignores the tap for the guard', () => {
    const { rc, state } = setUpRoom(curriculum, { ...allSessions(curriculum)[0]!, mode: 'drill' });
    const { plan } = planMove(rc, state, 'elite');
    expect(skipLandsOn(plan.order)).toBe('ready');
    const missOrder = ['commit', 'reply', 'state', 'sheet', 'next', 'ready'] as const;
    expect(skipLandsOn(missOrder)).toBe('sheet');
    expect(skipLandsOn(missOrder, true)).toBe('ready');
    expect(beatForElapsed(plan, 0, { skipped: true })).toBe('ready');
    expect(MOTION.beat.skipGuard).toBeLessThanOrEqual(250);
    expect(beatForElapsed(plan, plan.at.thinking ?? 0).valueOf()).toBe('thinking');
  });

  it('passes the spotlight along the lines the turn actually added, in time order', () => {
    const session = allSessions(curriculum).find((item) => item.clusterId === 'agentic_harness' && item.verticalId === 'banking_fsi' && !item.seatId && item.tier === 1 && item.drillIndex === 0);
    expect(session).toBeTruthy();
    const { rc, state } = setUpRoom(curriculum, { ...session!, mode: 'drill' });
    let rs = state;
    let chained = false;
    for (let step = 0; step < 12 && !roomDone(rs); step += 1) {
      const { plan, next } = planMove(rc, rs, 'elite');
      const times = plan.spots.map((spot) => spot.at);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(new Set(plan.spots.map((spot) => spot.id)).size).toBe(plan.spots.length);
      if (plan.added.replies.length + plan.added.setup.length > 1) {
        chained = true;
        const later = plan.spots.at(-1)!;
        expect(lineOnStage(plan.spots, later.at)).toBe(later.id);
        expect(lineOnStage(plan.spots, 0)).toBe(plan.spots[0]?.id ?? null);
      }
      rs = next.state;
    }
    expect(chained, 'the Northbridge account has a turn where more than one buyer speaks').toBe(true);
  });

  it('latches brisk after three skips and keeps it after a full reveal', () => {
    let pace = { streak: 0, brisk: false };
    pace = noteReveal(pace, true);
    pace = noteReveal(pace, true);
    expect(pace.brisk).toBe(false);
    pace = noteReveal(pace, true);
    expect(pace).toEqual({ streak: 3, brisk: true });
    pace = noteReveal(pace, false);
    expect(pace).toEqual({ streak: 0, brisk: true });
  });

  it('caps the reading dwell and turns a verdict into one word', () => {
    expect(replyDwellMs(0)).toBe(MOTION.beat.readBase);
    expect(replyDwellMs(15)).toBe(MOTION.beat.readBase + 15 * MOTION.beat.readPerWord);
    expect(replyDwellMs(80)).toBe(MOTION.beat.readCap);
    expect(verdictWord('Opened. Now pin it down.')).toBe('Opened.');
    expect(verdictWord('Verified.')).toBe('Verified.');
    expect(verdictWord('Too soft. Nothing to cite.')).toBe('Soft.');
    expect(countWords('Pin down: decision process')).toBe(4);
  });

  it('remembers at most 200 analytics events', () => {
    const events: TrackEvent[] = Array.from({ length: 205 }, (_, index) => ({ event: 'reveal_started', props: { index }, t: index }));
    const kept = events.reduce<TrackEvent[]>((buffer, event) => remember(buffer, event), []);
    expect(kept).toHaveLength(200);
    expect(kept[0]?.props.index).toBe(5);
  });
});

describe('reveal: scroll follows the newest beat', () => {
  it('scrolls only as far as the newest beat needs, and stops when the learner scrolls up', () => {
    const header = { headerBottom: 60, floor: 667, userScrolledUp: false as boolean };
    expect(anchorDelta({ ...header, target: { top: 200, bottom: 280 }, keep: null })).toBe(0);
    expect(anchorDelta({ ...header, target: { top: 500, bottom: 700 }, keep: null })).toBe(700 - (667 - 16));
    expect(anchorDelta({ ...header, userScrolledUp: true, target: { top: 500, bottom: 900 }, keep: null })).toBe(0);
    const needed = 700 - (667 - 16);
    const kept = anchorDelta({ ...header, target: { top: 400, bottom: 700 }, keep: { top: 80, bottom: 140 } });
    expect(kept).toBe(needed);
    const lifted = anchorDelta({ ...header, target: { top: 20, bottom: 80 }, keep: null });
    expect(lifted).toBeLessThan(0);
  });

  it('compensates a fold so the line under the finger does not move', () => {
    const before = 420;
    const after = 260;
    const shift = foldCompensation(before, after);
    expect(after - shift).toBe(before);
    expect(Math.abs(after - shift - before)).toBeLessThanOrEqual(4);
  });

  it('treats an upward scroll the code did not start as the learner reading history', () => {
    expect(scrollCameFromUser({ deltaY: -12, fromCode: false })).toBe(true);
    expect(scrollCameFromUser({ deltaY: -12, fromCode: true })).toBe(false);
    expect(scrollCameFromUser({ deltaY: 20, fromCode: false })).toBe(false);
  });
});
