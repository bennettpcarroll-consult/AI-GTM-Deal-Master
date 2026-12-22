import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { meetingReducer, openMeeting, type DebriefState, type Reaction } from '@/components/room/meeting';
import type { RoomState } from '@/lib/deal-room';
import { nextRevealChange, type RevealPlan } from '@/lib/reveal';
import { ROOM_FILES } from '../helpers/room';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const roomAt = (n: number) => ({ index: n }) as unknown as RoomState;
const reaction = (pushback: boolean) => ({ pushback: pushback ? {} : null }) as unknown as Reaction;

/** Wave 2 of the reconciled audit plan (Benney, 2026-12-22): the room in five files round one reducer. */
describe('one meeting, one reducer', () => {
  it('plays from the huddle to the debrief, and a move stands until you continue', () => {
    let state = openMeeting(roomAt(0), false);
    expect(state.phase).toBe('huddle');
    state = meetingReducer(state, { type: 'enter' });
    state = meetingReducer(state, { type: 'caught', beatId: 'b1' });
    state = meetingReducer(state, { type: 'play', room: roomAt(1), reaction: reaction(false) });
    expect(state).toMatchObject({ phase: 'room', caughtBeat: 'b1', priceAsked: false });
    expect(state.reaction).not.toBeNull();
    state = meetingReducer(state, { type: 'continue' });
    expect(state.reaction).toBeNull();
    expect(state.room).toEqual(roomAt(1));
    state = meetingReducer(state, { type: 'finish', debrief: {} as DebriefState });
    expect(state.phase).toBe('debrief');
  });

  it('asks for a price once, and the answer outlives the turn', () => {
    let state = meetingReducer(openMeeting(roomAt(0), false), { type: 'play', room: roomAt(1), reaction: reaction(true) });
    expect(state.priceAsked).toBe(true);
    const move = { answer: 'conceded' as const, pct: 22 };
    state = meetingReducer(state, { type: 'price', move });
    expect(state.priceAnswer).toBe('conceded');
    state = meetingReducer(state, { type: 'continue' });
    expect(state.priceAnswer).toBeNull();
    expect(state.price).toEqual(move);
    expect(state.priceAsked).toBe(true);
  });

  it('a refresh brings back the room and the price already given', () => {
    const move = { answer: 'traded' as const, pct: 20 };
    const resumed = meetingReducer(openMeeting(roomAt(0), false), { type: 'resume', room: roomAt(3), price: move });
    expect(resumed).toMatchObject({ phase: 'room', price: move, priceAsked: true });
    expect(meetingReducer(openMeeting(roomAt(0), false), { type: 'resume', room: roomAt(3), price: null }).priceAsked).toBe(false);
  });

  it('keeps the room in files a person can read, with the meeting state in the reducer alone', () => {
    for (const path of ROOM_FILES) {
      expect(existsSync(join(process.cwd(), path)), path).toBe(true);
      expect(read(path).split('\n').length, path).toBeLessThan(1600);
    }
    expect(read('src/components/room-session.tsx')).not.toMatch(/set(Phase|Room|Reaction|Price|Debrief)\(/);
  });
});

describe('the reveal sleeps between beats', () => {
  it('wakes on the plan\'s own moments, never every frame', () => {
    const plan = { at: { commit: 0, reply: 900 }, spots: [{ id: 'a', at: 0 }, { id: 'b', at: 1400 }], setupAt: null, optionsAt: 2000, plannedMs: 2200 } as unknown as RevealPlan;
    expect(nextRevealChange(plan, 0)).toBe(900);
    expect(nextRevealChange(plan, 900)).toBe(1400);
    expect(nextRevealChange(plan, 2100)).toBe(2200);
    expect(nextRevealChange(plan, 2200)).toBeNull();
    expect(read('src/components/reveal/use-reveal.ts')).not.toContain('requestAnimationFrame');
  });
});
