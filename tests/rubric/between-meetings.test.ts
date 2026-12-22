import { describe, expect, it } from 'vitest';
import { betweenCast, eventCosts } from '../../src/components/room/between-meetings';
import { answerEvent, EVENT_MEETINGS, EVENTS, eventsDue, eventTone, type EventKind } from '../../src/lib/between';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { dealCalendar } from '../../src/lib/deal-calendar';
import { dealLife } from '../../src/lib/deal-life';
import { postureFor, setUpRoom } from '../../src/lib/deal-room';
import { allPaths } from '../../src/lib/paths';
import { recordBetween, resetTrajectory, type Trajectory } from '../../src/lib/store';
import { playDeal } from '../helpers/play-deal';

/**
 * Between meetings (rigor audit 2026-12-21, wave 7): three things land, one is answered, and the other two each take
 * something the deal already counts. Nothing here is decoration: every line on the screen is a change in the deal.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const words = curriculum.room.between;

const answered = (deal: Trajectory, picks: Partial<Record<5 | 9, EventKind>>): Trajectory => ({
  ...deal,
  between: EVENT_MEETINGS.flatMap((meeting) => {
    const pick = picks[meeting];
    if (!pick) return [];
    const { people, inRoom } = betweenCast({ ...deal, sessions: deal.sessions.slice(0, meeting - 1) }, meeting);
    return [answerEvent(meeting, pick, people, inRoom)];
  })
});

describe('the three events', () => {
  it('land before meetings 5 and 9, once, and never on a deal that is over or already past them', () => {
    const at = (held: number) => playDeal(curriculum, paths[0]!, () => 'elite', held);
    const due = Array.from({ length: 12 }, (_, index) => index + 1).filter((meeting) => eventsDue(at(meeting - 1).deal, meeting));
    expect(due).toEqual([...EVENT_MEETINGS]);
    const { state, deal } = at(4);
    const made = recordBetween(state, deal.id, { meeting: 5, picked: 'legal', cold: [] });
    expect(eventsDue(made.trajectories[0]!, 5)).toBeNull();
    expect(recordBetween(made, deal.id, { meeting: 5, picked: 'rival', cold: [] })).toEqual(made);
    expect(eventsDue(at(5).deal, 5)).toBeNull();
    expect(eventsDue({ ...deal, ending: { kind: 'no_decision', meeting: 7, sessionId: 'x' } }, 5)).toBeNull();
    // A deal saved before its meetings counted is left alone.
    expect(eventsDue({ ...deal, sessions: deal.sessions.map(({ live: _live, ...session }) => session) }, 5)).toBeNull();
    expect(resetTrajectory(made, deal.id).trajectories[0]!.between).toBeUndefined();
  });

  it('name three different people on every path, and the rival always reaches someone in the next meeting', () => {
    for (const path of paths) for (const meeting of EVENT_MEETINGS) {
      const { deal } = playDeal(curriculum, path, () => 'elite', meeting - 1);
      const { people, inRoom, names } = betweenCast(deal, meeting);
      expect(people.champion, path.where).not.toBeNull();
      expect(inRoom, path.where).toContain(people.target);
      expect(new Set([names.champion, names.legal, names.target]).size, `${path.where} ${JSON.stringify(names)}`).toBe(3);
    }
  });

  it('come back changed at meeting 9: worse where they were left, new where they were handled', () => {
    const { deal } = playDeal(curriculum, paths[0]!, () => 'elite', 8);
    const second = answered(deal, { 5: 'legal' });
    expect(EVENTS.map((kind) => eventTone(second, 9, kind))).toEqual(['left', 'handled', 'left']);
    for (const kind of EVENTS) expect(new Set([words.notes.first[kind], words.notes.handled[kind], words.notes.left[kind]]).size).toBe(3);
  });
});

describe('what was left', () => {
  it('moves the signature a week each time legal waits, on every path', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 9);
      const sign = (picks: Partial<Record<5 | 9, EventKind>>) => dealCalendar(curriculum, answered(deal, picks)).signature!;
      const base = dealCalendar(curriculum, deal).signature!;
      expect([sign({ 5: 'legal', 9: 'legal' }), sign({ 5: 'champion', 9: 'legal' }), sign({ 5: 'rival', 9: 'champion' })], path.where).toEqual([base, base + 1, base + 2]);
    }
  });

  it('takes cover from a champion who was left alone, and never ends a strong deal by itself', () => {
    const soft = playDeal(curriculum, paths[0]!, (meeting) => (meeting === 4 || meeting === 6 ? 'weak' : 'elite'), 6).deal;
    expect(dealLife(soft.sessions, answered(soft, { 5: 'champion' }).between).momentum).toBe(dealLife(soft.sessions, answered(soft, { 5: 'legal' }).between).momentum + 1);
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 12);
      expect(dealLife(deal.sessions, answered(deal, { 5: 'legal', 9: 'legal' }).between), path.where).toMatchObject({ warned: false, ending: null });
    }
  });

  it('opens the next meeting guarded for exactly the people who were left', () => {
    for (const path of paths) for (const meeting of EVENT_MEETINGS) {
      const { deal } = playDeal(curriculum, path, () => 'elite', meeting - 1);
      for (const pick of EVENTS) {
        const { people, inRoom, names } = betweenCast(deal, meeting);
        const { cold } = answerEvent(meeting, pick, people, inRoom);
        const { state } = setUpRoom(curriculum, { ...path, tier: Math.ceil(meeting / 3) as 2 | 3, mode: 'drill', drillIndex: (meeting - 1) % 3, carry: { cold } });
        expect(state.cold ?? [], `${path.where} ${pick}`).toEqual(cold);
        for (const role of cold) expect(['guarded', 'hostile'], `${path.where} ${role}`).toContain(postureFor(state, role));
        expect(cold.includes(people.target!), path.where).toBe(pick !== 'rival');
        const costs = eventCosts(pick, cold, people, names);
        expect(costs).toHaveLength(2);
        for (const line of costs) expect(line).not.toMatch(/[{}!—]|undefined/);
      }
    }
  });
});
