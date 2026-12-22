import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { countedMeetings, dealLife, dealWarned, sessionMeeting, WARN_FROM } from '../../src/lib/deal-life';
import { forecastFor, forecastWithMeeting } from '../../src/lib/forecast';
import { lossReview } from '../../src/lib/loss-review';
import { meetingMission } from '../../src/lib/deal-mission';
import { nextStep, pathFor } from '../../src/lib/path';
import { allPaths } from '../../src/lib/paths';
import { drillKey, recordFinalReview, recordSession, resetTrajectory } from '../../src/lib/store';
import { meetingOf, playDeal } from '../helpers/play-deal';

/**
 * A deal you can lose (rigor audit 2026-12-21, wave 5). Every path is played strong, soft and badly, through the same
 * steps the app offers: strong play always closes, soft play drifts to No decision, and nobody loses without a warning.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const read = (path: string) => readFileSync(path, 'utf8');

describe('how a deal ends', () => {
  it('strong play closes every deal in 12 meetings, and is never warned', () => {
    for (const path of paths) {
      const { deal, order } = playDeal(curriculum, path, () => 'elite');
      expect(order, path.where).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      expect(deal.ending, path.where).toBeUndefined();
      expect(forecastFor(curriculum, deal).label, path.where).toBe('Closed won');
      deal.sessions.forEach((_, index) => expect(dealLife(deal.sessions.slice(0, index + 1)).warned, path.where).toBe(false));
    }
  });

  it('soft play every time drifts to No decision on every path, never before meeting 7 and never unwarned', () => {
    for (const path of paths) {
      // The few soft rooms that lose a buyer altogether have to be won back, so the run plays those strong the second time.
      let last = 0;
      const { state, deal } = playDeal(curriculum, path, (meeting) => {
        const again = meeting === last;
        last = meeting;
        return again ? 'elite' : 'weak';
      });
      const ending = deal.ending;
      expect(ending, path.where).toBeDefined();
      expect(ending!.meeting, path.where).toBeGreaterThan(WARN_FROM);
      expect(dealWarned({ sessions: deal.sessions.slice(0, -1) }), path.where).toBe(true);
      expect(nextStep(pathFor(curriculum, state, deal)), path.where).toBeUndefined();
      expect(forecastFor(curriculum, deal).label, path.where).toBe(curriculum.room.forecast[ending!.kind]);
    }
  });

  it('a walk-out after the warning is Closed lost; before meeting 7 nothing ends, however badly it goes', () => {
    for (const path of paths) {
      const { deal, order } = playDeal(curriculum, path, (meeting) => (meeting < 7 ? 'elite' : 'trap'));
      expect(deal.ending?.kind, path.where).toBe('closed_lost');
      expect(order.at(-1), path.where).toBe(7);
      const early = playDeal(curriculum, path, () => 'trap', 9);
      expect(early.deal.ending, path.where).toBeUndefined();
      expect(new Set(early.order), path.where).toEqual(new Set([1]));
    }
  });

  it('winning the meeting after the warning saves the deal', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, (meeting, held) => (held < 12 && [4, 5, 6].includes(meeting) ? 'weak' : 'elite'));
      expect(deal.ending, path.where).toBeUndefined();
      expect(forecastFor(curriculum, deal).label, path.where).toBe('Closed won');
    }
  });
});

describe('a soft meeting costs proof, not the course', () => {
  it('one soft meeting moves on, and the deal still closes once its proof is won', () => {
    for (const path of paths) {
      for (const soft of [2, 8, 11, 12]) {
        const seen = new Set<number>();
        const { deal, order } = playDeal(curriculum, path, (meeting) => {
          const first = !seen.has(meeting);
          seen.add(meeting);
          return meeting === soft && first ? 'weak' : 'elite';
        });
        const run = deal.sessions[order.indexOf(soft)]!;
        const where = `${path.where} meeting ${soft}`;
        if (!run.walkedOut && soft < 12) expect(order[order.indexOf(soft) + 1], where).toBe(soft + 1);
        expect(forecastFor(curriculum, deal), where).toMatchObject({ label: 'Closed won', verified: 8 });
      }
    }
  });

  it('a soft meeting never reads as passed', () => {
    const path = paths[0]!;
    const state = playDeal(curriculum, path, () => 'weak', 1);
    expect(state.deal.drills[drillKey(1, 'd1')]).toMatchObject({ passed: false, held: true });
    expect(pathFor(curriculum, state.state, state.deal)[0]!.nodes[0]).toMatchObject({ state: 'done', soft: true });
  });
});

describe('fair to every save', () => {
  const path = paths[0]!;
  it('meetings saved before deals could be lost never count against one', () => {
    const old = Array.from({ length: 12 }, (_, index) => {
      const { live: _live, walkedOut: _walked, ...record } = meetingOf(curriculum, path, index + 1, 'trap');
      return record;
    });
    expect(dealLife(old)).toEqual(dealLife([]));
  });
  it('playing a won meeting again is practice', () => {
    const { deal } = playDeal(curriculum, path, () => 'elite', 9);
    const practice = [...deal.sessions, ...[7, 7, 7, 7].map((meeting) => meetingOf(curriculum, path, meeting, 'trap'))];
    expect(countedMeetings(practice)).toHaveLength(9);
    expect(dealLife(practice).warned).toBe(false);
  });
  it('an ending is written once: later play, the final review and new rules cannot change it, only a reset', () => {
    const { state, deal } = playDeal(curriculum, path, (meeting) => (meeting < 7 ? 'elite' : 'trap'));
    const later = recordFinalReview(recordSession(state, deal.id, meetingOf(curriculum, path, 7, 'elite')), deal.id, 100, true).trajectories[0]!;
    expect(later.ending).toEqual(deal.ending);
    expect(later.finalReview).toBeUndefined();
    expect(resetTrajectory(state, deal.id).trajectories[0]!.ending).toBeUndefined();
  });
  it('the room previews the ending the debrief saves', () => {
    const { deal } = playDeal(curriculum, path, (meeting) => (meeting < 7 ? 'elite' : 'trap'));
    const { ending: _ending, ...before } = { ...deal, sessions: deal.sessions.slice(0, -1) };
    expect(forecastWithMeeting(curriculum, before, deal.sessions.at(-1)!)).toEqual(forecastFor(curriculum, deal));
  });
});

describe('the words', () => {
  it('the champion warns in one line, and the goal answers it, on every path', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'weak', 6);
      if (!dealWarned(deal)) continue;
      const next = Math.max(...deal.sessions.map(sessionMeeting)) + 1;
      const mission = meetingMission(curriculum, deal, Math.ceil(next / 3) as 1 | 2 | 3 | 4, (next - 1) % 3, (role) => role);
      expect(mission.note, path.where).toBe(curriculum.room.champion_note.warning);
      expect(mission.from, path.where).toBeTruthy();
      expect(mission.goal, path.where).toContain('or the deal ends here');
    }
  });

  it('every industry has its own last call for each ending: short, plain, and no two alike', () => {
    const lines = Object.values(curriculum.verticals).flatMap((vertical) => Object.values(vertical.loss_reviews));
    expect(lines).toHaveLength(24);
    expect(new Set(lines).size).toBe(24);
    for (const line of lines) {
      expect(line.split(/\s+/).length, line).toBeLessThanOrEqual(26);
      expect(line, line).not.toMatch(/\b(he|she|his|her|him)\b|—|!/i);
    }
  });

  it('the loss review names meetings that were not won and one habit, on every path', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, (meeting) => (meeting < 7 ? 'elite' : 'trap'));
      const review = lossReview(curriculum, deal, deal.ending!);
      expect(review.turned.map((row) => row.meeting), path.where).toEqual([7]);
      expect(review.turned[0]!.title, path.where).not.toBe('');
      expect(review.lostK, path.where).toBeGreaterThan(0);
      expect(review.from, path.where).toBeTruthy();
      // The last call is never made by the person it is about.
      const role = review.from!.split(', ').slice(1).join(', ') || review.from!;
      expect(review.said.toLowerCase(), path.where).not.toContain(role.toLowerCase());
    }
  });

  it('the screens read the ending: the path shows the review, the debrief leads to it, the room is shut', () => {
    expect(read('src/app/path/page.tsx')).toContain('<LossReview');
    expect(read('src/components/room/debrief.tsx')).toContain('outcomeOf(record)');
    expect(read('src/app/room/[tier]/[mode]/room-page.tsx')).toContain('over.current');
    expect(read('src/components/room-session.tsx')).toContain('live: true');
  });
});
