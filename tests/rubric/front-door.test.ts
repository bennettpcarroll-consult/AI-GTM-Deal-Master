import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import copy from '../../curriculum/front_door.json';
import { PORTRAIT_MANIFEST } from '../../src/data/cast/cast-registry';
import { CLUSTER_IDS } from '../../src/lib/curriculum/ids';
import { figureSrc, type FigureAngle, type FigurePose } from '../../src/lib/figures';
import { ROOM_IDS, SOFT_ROOMS } from '../../src/lib/room-stages';

/**
 * The front door v2 (2026-12-23), from Benney's workshop on a playable prototype. It holds what Benney decided: a
 * meeting you play, the whole AI stack, no fear, few words, no deal values, and text that never fights the painting.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const page = read('src/app/page.tsx');
const css = read('src/app/front-door.css');
const SCENES = ['hero-room', 'stack-building', 'one-sentence', 'behaviours', 'your-seat'];

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  return value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];
}
const words = strings(copy);
const count = (text: string) => text.split(/\s+/).length;

describe('front door v2', () => {
  it('runs five scenes in order, and says what this is', () => {
    const order = ['<HeroRoom', '<StackBuilding', '<OneSentence', '<Behaviours', '<YourSeat'].map((scene) => page.indexOf(scene));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(copy.category).toBe('Enterprise AI Deal Simulator');
    expect(page).toContain('{copy.category}');
    expect(page).not.toMatch(/^'use client'/);
  });

  it('says it in few words, with no fear and no deal values', () => {
    for (const heading of [copy.headline.join(' '), copy.stack.headline, copy.sentence.headline, copy.behaviours.headline.join(' '), copy.close.headline]) {
      expect(count(heading), heading).toBeLessThanOrEqual(8);
    }
    for (const line of words) expect(count(line), line).toBeLessThanOrEqual(18);
    const all = words.join('\n');
    expect(all).not.toMatch(/scare|afraid|left behind|replace you|obsolete|falling behind|too late/i);
    expect(all).not.toMatch(/[$€£]|TCV|\bACV\b/);
    expect([page, ...SCENES.map((name) => read(`src/components/home/${name}.tsx`))].join('\n')).not.toMatch(/yearOne|threeYear|formatMoneyK|dealEconomics|TCV/);
  });

  it('teaches one skill a beat: map the room, diagnose it, set the strategy', () => {
    const { beats, people, blocker } = copy.room;
    expect(beats.map((beat) => beat.task[0])).toEqual(['Map the room.', 'Diagnose it.', 'Set the strategy.']);
    // The deal waits on the veto holder, and everyone can be heard before you choose.
    expect(people[blocker as keyof typeof people]).toHaveProperty('veto');
    expect(Object.keys(beats[0]!.map!)).toEqual(Object.keys(people));
    for (const beat of beats.slice(1)) {
      expect(beat.moves!.filter((move) => 'strong' in move && move.strong)).toHaveLength(1);
      for (const move of beat.moves!) expect(move.lesson.length).toBeGreaterThan(10);
      expect(Object.keys(beat.think)).toEqual(Object.keys(people));
    }
    // The strong move is not always in the same place.
    expect(new Set(beats.slice(1).map((beat) => beat.moves!.findIndex((move) => 'strong' in move))).size).toBe(2);
    // The script calls people by the names the cast gives them.
    for (const [seat, { person }] of Object.entries(people)) {
      expect(PORTRAIT_MANIFEST.find(({ id }) => id === `cast-${person}`)?.firstName.toLowerCase()).toBe(seat);
    }
  });

  it('shows the whole AI stack, compute at the bottom', () => {
    expect(Object.keys(copy.stack.layers).sort()).toEqual([...CLUSTER_IDS].sort());
    expect(page).toContain('[...CLUSTER_IDS].reverse()');
    for (const layer of Object.values(copy.stack.layers)) {
      expect(ROOM_IDS as readonly string[]).toContain(layer.room);
      expect(layer.people).toHaveLength(4);
    }
  });

  it('says what you get, and moves only when the visitor does', () => {
    expect(page).toContain('promise={copy.promise}');
    expect(copy.promise).toMatch(/graded/i);
    expect(copy.promise).toMatch(/free, no login/i);
    // Nothing opens or slides under a reader: floors and the two sentences wait for a tap.
    expect(read('src/components/home/stack-building.tsx')).not.toMatch(/setTimeout|setInterval/);
    // One sentence apart is a choice of two buttons, never a drag (Benney, 2026-12-23), and neither is marked as the better one.
    const sentence = read('src/components/home/one-sentence.tsx');
    expect(sentence).not.toMatch(/onPointer|type="range"|setTimeout|requestAnimationFrame/);
    expect(sentence).toContain('aria-pressed={now === side}');
    // Only what a buyer said reaches the record, so pitching earns nothing.
    expect(copy.behaviours.ways.map((way) => Boolean('proven' in way && way.proven))).toEqual([false, true, true]);
  });

  it('seats only people who are painted for the chair they take', () => {
    const wanted: [number, FigureAngle, FigurePose[]][] = [];
    const table = (people: number[], poses: FigurePose[]) => people.forEach((person, chair) => wanted.push([person, chair === 0 || chair === people.length - 1 ? 'side' : 'front', poses]));
    const room = copy.room.people;
    table([room.elena.person, room.malcolm.person, room.denise.person, room.hiroshi.person], ['listening', 'speaking', 'leaning-in', 'guarded', 'checking-out', 'leaving']);
    for (const layer of Object.values(copy.stack.layers)) table(layer.people, ['listening', 'speaking', 'leaning-in']);
    table(copy.sentence.people, ['listening', 'checking-out', 'leaving', 'leaning-in', 'speaking']);
    table(copy.close.people, ['checking-out', 'listening', 'leaning-in']);
    for (const person of copy.behaviours.people) wanted.push([person, 'front', copy.behaviours.ways.map(({ pose }) => pose as FigurePose)]);
    const missing = wanted.flatMap(([person, angle, poses]) => poses.map((pose) => figureSrc(person, angle, pose))).filter((src) => !existsSync(join(ROOT, 'public', src)));
    expect(missing).toEqual([]);
  });

  it('keeps large text off sharp paintings, and the soft rooms light', () => {
    for (const id of Object.keys(SOFT_ROOMS)) expect(page).toContain(`SOFT_ROOMS.${id}`);
    for (const src of Object.values(SOFT_ROOMS)) expect(statSync(join(ROOT, 'public', src)).size / 1024, src).toBeLessThanOrEqual(12);
  });

  it('is white, with one headline size and every colour from the tokens', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b(?![^{]*\{)/i);
    expect(css).not.toMatch(/color-scheme|prefers-color-scheme|bg-ink/);
    expect(read('src/components/home/hero-room.tsx').match(/<h1/g)).toHaveLength(1);
    expect(page).toContain('bg-paper');
  });

  it('loads a pose only when it is needed, and moves people by the room\'s own rules', () => {
    const stage = read('src/components/home/stage.tsx');
    expect(stage).toContain('carryHead(person, angle, item, shown)');
    expect(stage).toContain('for (const item of [shown, pose, ...warm])');
    expect(stage).toContain('className="room-figure-poses"');
  });
});
