import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { calendarLine, dealCalendar, dealPostponed, leadTimes } from '../../src/lib/deal-calendar';
import { meetingMission } from '../../src/lib/deal-mission';
import { allPaths } from '../../src/lib/paths';
import type { Trajectory } from '../../src/lib/store';
import { meetingOf, playDeal } from '../helpers/play-deal';

/**
 * The deal calendar (rigor audit 2026-12-21, wave 5): weeks pass because meetings are held, the lead times are the ones
 * the buyers state, and what you do early decides the week the signature lands.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const words = curriculum.room.calendar;
const at = (deal: Trajectory) => dealCalendar(curriculum, deal);

const NUMBER: Record<string, number> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fourteen: 14 };

describe('weeks', () => {
  it('strong play signs inside the quarter on every path', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite');
      const calendar = at(deal);
      expect(calendar, path.where).toMatchObject({ state: 'won', late: 0, legalStarted: true });
      expect(calendar.signature, path.where).toBeLessThanOrEqual(calendar.close);
      expect(calendarLine(calendar, words), path.where).toBe(`Signed in week ${calendar.signature} of ${calendar.close}`);
    }
  });

  it('by meeting 8 a deal with soft meetings signs later than a strong one, on every path', () => {
    for (const path of paths) {
      const strong = at(playDeal(curriculum, path, () => 'elite', 7).deal);
      const soft = at(playDeal(curriculum, path, (meeting) => (meeting >= 4 && meeting <= 6 ? 'weak' : 'elite'), 7).deal);
      expect(soft.signature!, path.where).toBeGreaterThan(strong.signature!);
      expect(soft.week, path.where).toBeGreaterThan(strong.week);
    }
  });

  it('starting legal beside the approvals never signs later than starting it after them, and usually sooner', () => {
    let sooner = 0;
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 6);
      const strip = { ...deal, sessions: deal.sessions.map(({ bindings, ...session }) => ({ ...session, bindings: Object.fromEntries(Object.entries(bindings).filter(([, binding]) => binding?.signal !== 'paper_process')) })) } as Trajectory;
      const beside = at(deal);
      const after = at(strip);
      expect(after.legalStarted, path.where).toBe(false);
      expect(beside.signature!, path.where).toBeLessThanOrEqual(after.signature!);
      if (beside.signature! < after.signature!) sooner += 1;
    }
    expect(sooner / paths.length).toBeGreaterThan(0.5);
  });

  it('two meetings in a row that fall short move the next one back, and the champion says so', () => {
    const path = paths[0]!;
    const { deal } = playDeal(curriculum, path, (meeting) => (meeting < 3 ? 'elite' : 'weak'), 4);
    expect(dealPostponed(deal)).toBe(true);
    expect(at(deal).week).toBe(1 + 2 + 2 + 3);
    expect(meetingMission(curriculum, deal, 2, 1, (role) => role).note).toBe(curriculum.room.champion_note.postponed);
  });
});

describe('the line', () => {
  it('says nothing it has not been told: no signature week before the buyer states the approval path', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 0);
      const calendar = at(deal);
      expect(calendar.signature, path.where).toBeNull();
      expect(calendarLine(calendar, words), path.where).toBe(`Week 1 of ${calendar.close} · approval path not known yet`);
    }
  });

  it('is one short line in every state', () => {
    for (const path of paths) {
      for (const style of ['elite', 'weak', 'trap'] as const) {
        const { deal } = playDeal(curriculum, path, () => style, 14);
        deal.sessions.forEach((_, index) => {
          const line = calendarLine(at({ ...deal, ending: undefined, finalReview: undefined, sessions: deal.sessions.slice(0, index + 1) }), words);
          expect(line.length, line).toBeLessThanOrEqual(64);
          expect(line, line).not.toMatch(/[{}]|undefined|null|NaN/);
        });
      }
    }
  });

  it('a replayed win and a meeting saved before the calendar never cost extra weeks', () => {
    const path = paths[0]!;
    const { deal } = playDeal(curriculum, path, () => 'elite', 5);
    const again = { ...deal, sessions: [...deal.sessions, meetingOf(curriculum, path, 3, 'trap'), meetingOf(curriculum, path, 5, 'weak')] };
    expect(at(again)).toEqual(at(deal));
    const old = [1, 2, 2, 2, 3].map((meeting) => {
      const { live: _live, walkedOut: _walked, ...record } = meetingOf(curriculum, path, meeting, 'elite');
      return record;
    });
    expect(at({ ...deal, sessions: old }).week).toBe(4);
  });
});

describe('the lead times', () => {
  it('are the weeks the buyers state, wherever a line states one number', () => {
    let checked = 0;
    for (const scenario of Object.values(curriculum.scenarios)) {
      const { calendar, buyer_reveals } = scenario.deal;
      for (const [line, weeks] of [
        [buyer_reveals.decision_process.verbatim, calendar.decision_weeks],
        [buyer_reveals.paper_process.verbatim, calendar.paper_weeks]
      ] as const) {
        const said = [...line.matchAll(/\b(\w+) weeks\b/gi)].map((match) => NUMBER[match[1]!.toLowerCase()]).filter(Boolean);
        if (said.length !== 1 || /thirty days of notice/i.test(line)) continue;
        expect(weeks, `${scenario.id}: ${line}`).toBe(said[0]);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(115);
  });

  it('an arc uses the weeks its own people quote', () => {
    for (const arc of Object.values(curriculum.arcs)) {
      const line = arc.pillars[0]!.drills.flatMap((drill) => drill.beats.flatMap((beat) => beat.options)).find((option) => option.evidence?.key === 'decision_process' && option.evidence.level === 'verbatim')?.reply ?? '';
      const said = NUMBER[/\b(\w+) weeks\b/i.exec(line)?.[1]?.toLowerCase() ?? ''];
      if (!said) continue;
      expect(leadTimes(curriculum, { clusterId: arc.cluster, verticalId: arc.vertical, seatId: arc.seat }).decision_weeks, `${arc.id}: ${line}`).toBe(said);
    }
  });
});
