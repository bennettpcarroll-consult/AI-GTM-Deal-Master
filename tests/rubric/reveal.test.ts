import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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
  speakDwellMs,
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
          // A conversation, not a quiz (Benney, 2026-12-13, Round 11): a move has no read beat and no verdict word.
          expect(planned.order, `${where} ${kind}`).not.toContain('read');
          if (kind !== 'elite') continue;
          expect(planned.plannedMs, where).toBeGreaterThan(0);
          expect(planned.verdict, where).toBeNull();
          // A strong move never stops for Continue: the room moves on by itself.
          expect(planned.order, where).not.toContain('sheet');
          if (planned.order.includes('reply') && planned.order.includes('state')) expect(orderOf(planned, 'reply'), where).toBeLessThan(orderOf(planned, 'state'));
          if (planned.order.includes('state') && planned.order.includes('next')) expect(orderOf(planned, 'state'), where).toBeLessThan(orderOf(planned, 'next'));
          // Each line holds for its reading time: nothing squeezes the turn (the 3.5s cap is gone).
          expect(planned.scales.dwell, where).toBe(1);
          if (planned.at.reply !== undefined && planned.at.state !== undefined) {
            const reading = planned.added.replies.reduce((sum, turn) => sum + replyDwellMs(countWords(turn.content)), 0);
            expect(planned.at.state - planned.at.reply, where).toBeGreaterThanOrEqual(reading);
          }
          // The next speaker's line is read before the options rise.
          if (planned.setupAt !== null) {
            const reading = planned.added.setup.reduce((sum, turn) => sum + replyDwellMs(countWords(turn.content)), 0);
            expect(planned.optionsAt - planned.setupAt, where).toBeGreaterThanOrEqual(reading);
          }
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
        // The cool reply stays in the room before the lesson arrives.
        expect(plan.at.sheet! - plan.at.state!, session.where).toBeGreaterThanOrEqual(MOTION.beat.missHold);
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
    // Every reply line takes the table on its own: one spot per line, in the order spoken.
    const { plan } = planMove(rc, state, 'elite');
    const replyIds = plan.added.replies.map((turn) => turn.id);
    expect(plan.spots.filter((spot) => replyIds.includes(spot.id)).map((spot) => spot.id)).toEqual(replyIds);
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

  it('holds a buyer line at reading pace, your own line a little quicker, and Catch the line for its verdict', () => {
    expect(MOTION.beat.readPerWord).toBeGreaterThanOrEqual(180);
    expect(MOTION.beat.cap).toBeGreaterThan(3500);
    expect(speakDwellMs(0)).toBe(MOTION.beat.speakMin);
    expect(speakDwellMs(200)).toBe(MOTION.beat.speakMax);
    expect(speakDwellMs(12)).toBeLessThan(replyDwellMs(12));
    const { rc, state } = setUpRoom(curriculum, { ...allSessions(curriculum)[0]!, mode: 'drill' });
    const caught = planReveal({ prev: state, next: state, outcome: null, goal: null, coached: true, reduced: false, brisk: false, catch: true, catchWords: 20 });
    expect(caught.order).toEqual(['commit', 'read', 'next', 'ready']);
    expect(caught.at.next! - caught.at.read!).toBeGreaterThanOrEqual(replyDwellMs(20));
    expect(currentBeat(rc, state)).toBeTruthy();
  });

  it('pauses a strong move that still waits on Hold the line, so Continue leads into the next speaker', () => {
    const { rc, state } = setUpRoom(curriculum, { ...allSessions(curriculum)[0]!, mode: 'drill' });
    const next = chooseMove(rc, state, pickIndex(rc, state, 'elite'));
    const plan = planReveal({ prev: state, next: next.state, outcome: next.outcome, goal: null, coached: true, reduced: false, brisk: false, hold: true });
    expect(plan.pauseAt).toBe('sheet');
    expect(plan.miss).toBe(false);
  });

  it('caps the reading dwell and turns a miss verdict into one word', () => {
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

describe('reveal: the room plays it as a conversation (Round 11)', () => {
  const room = readFileSync(join(__dirname, '../../src/components/room-session.tsx'), 'utf8');
  it('keeps your line on the table, moves on after a strong move, and lets the next speaker enter first', () => {
    expect(room).toContain('data-your-line="held"');
    expect(room).toMatch(/reaction\.outcome\.kind !== 'elite' \|\| reaction\.pushback\) return;\s*if \(reveal\.beat === 'next' \|\| reveal\.beat === 'ready'\) continueReaction\(\);/);
    expect(room).toContain('data-entrance');
    expect(room).toMatch(/!reveal\.showOptions \? null : beat && !catching/);
    // Catch the line holds its verdict: no skip straight after it starts.
    expect(room).not.toMatch(/reveal\.startCatch\([^;]*;\s*reveal\.skip\(\);/);
    // A strong move shows no Continue, and the dock holds no floor chip.
    expect(room).toMatch(/good && !pushback \? null :/);
    expect(room).not.toContain('data-delta');
  });

  it('tells the truth at the seams: still open, who joins, a walk-out, a clean title card (Round 11, W2)', () => {
    // "Still open" names only the last meeting's own targets.
    expect(room).toMatch(/binding\.bars < 4 && \(lastMeeting\?\.targets\.includes\(id as SignalId\)/);
    // The huddle names who joins today, from room.json.
    expect(room).toContain('fill(huddleCopy.joins');
    // The debrief names the next step once. The joiner's face stays on the huddle, not a second line here.
    expect(room).toContain('data-next-meeting');
    expect(room).toContain('cardWords.up_next');
    // A walk-out's header never says the meeting finished.
    expect(room).toContain('Walked out at move {room.picks.length}');
    // The title card is opaque from its first frame; its words leave before it lifts.
    const card = room.slice(room.indexOf('function MeetingTitleCard'));
    expect(card.slice(0, card.indexOf('<div className'))).not.toContain('animate-rise');
    expect(room).toContain("setTitleCard('quiet')");
  });

  it('leads the debrief with the line you won, folds the rest, and picks the Deal page up where the meeting ended (Round 11, W3)', () => {
    // The key win first, in the buyer's words; the score is a small line, not a 64px stat.
    expect(room).toContain('<WonLine');
    expect(room).toContain('data-debrief-score');
    expect(room).not.toMatch(/t-stat animate-pop/);
    // Portraits only for a buyer who left guarded, checking out, gone or walked out.
    expect(room).toContain('data-room-line');
    expect(room).not.toContain("size={moved ? 'xl' : 'md'}");
    // The follow-up is one quiet control. Skills built left for the Skills tab.
    expect(room).toContain('data-follow-up-toggle');
    expect(room).not.toContain('data-skills-built');
    expect(room).not.toContain('<MasteryBadge');
    const card = readFileSync(join(__dirname, '../../src/components/deal-card.tsx'), 'utf8');
    // The Deal card (Deal Pulse, 2026-12-15): the spine, its drawers, what happened, what's next, then the footer.
    const at = (mark: string) => card.indexOf(mark);
    const body = (mark: string) => card.indexOf(mark, card.indexOf('export function DealCard'));
    expect(at('data-deal-money')).toBeLessThan(at('data-deal-signal'));
    expect(body('data-spine-drawer')).toBeLessThan(body('data-deal-signal'));
    expect(body('data-deal-signal')).toBeLessThan(body('data-anchor-line'));
    expect(body('data-anchor-line')).toBeLessThan(body('data-deal-targets'));
    expect(body('data-deal-targets')).toBeLessThan(body('data-deal-footer'));
    expect(body('data-deal-prep')).toBeLessThan(body('data-deal-action'));
    expect(card).not.toContain('data-just-now');
    expect(card).not.toContain('data-position-line');
    expect(card).not.toMatch(/<dd className="t-heading/);
  });
});
