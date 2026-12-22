import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { dealCalendar } from '../../src/lib/deal-calendar';
import { CALL_MEETINGS, CALLS, callDue, callQuestions, evidenceCall, forecastAccuracy } from '../../src/lib/forecast-call';
import { gradePlan } from '../../src/lib/mutual-plan';
import { allPaths } from '../../src/lib/paths';
import { recordCall, resetTrajectory, type Trajectory } from '../../src/lib/store';
import { playDeal } from '../helpers/play-deal';

/**
 * The forecast call (rigor audit 2026-12-21, wave 7): the seller defends the deal with what buyers said, then calls it,
 * and the call is graded against the deal's own stage, dated steps and calendar. No answer key is written by hand.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const words = curriculum.room.forecast_call;
const name = (role: string) => role;

describe('the call', () => {
  it('reads strong play as Best case after meeting 6 and Commit after meeting 12, on every path', () => {
    for (const path of paths) {
      expect(evidenceCall(curriculum, playDeal(curriculum, path, () => 'elite', 6).deal).call, path.where).toBe('best_case');
      const { call, why } = evidenceCall(curriculum, playDeal(curriculum, path, () => 'elite', 12).deal);
      expect(call, path.where).toBe('commit');
      expect(why).toMatch(/week \d+ of \d+/);
    }
  });

  it('never lets a soft first half be called above Pipeline', () => {
    for (const path of paths) expect(evidenceCall(curriculum, playDeal(curriculum, path, () => 'weak', 6).deal).call, path.where).toBe('pipeline');
  });

  it('takes Commit away when the plan moved the signature past the quarter', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 12);
      const late: Trajectory = { ...deal, sessions: deal.sessions.map((session, index) => (index === 6 ? { ...session, plan: gradePlan(curriculum, deal, ['signature', 'legal', 'approvals', 'test']) } : session)) };
      const { call, why } = evidenceCall(curriculum, late);
      expect(call, path.where).toBe(dealCalendar(curriculum, late).late > 0 ? 'best_case' : 'commit');
      if (call === 'best_case') expect(why).toMatch(/past the quarter/);
    }
  });

  it('always gives a reason with nothing missing from it', () => {
    for (const path of paths) for (const style of ['elite', 'weak'] as const) for (const n of CALL_MEETINGS) {
      const { deal } = playDeal(curriculum, path, (meeting) => (style === 'weak' && meeting === n ? 'weak' : 'elite'), n);
      if (deal.ending) continue;
      const { why } = evidenceCall(curriculum, deal);
      expect(why, path.where).not.toMatch(/[{}!—]|undefined|: \./);
    }
  });
});

describe('the questions', () => {
  it('are answered with the deal’s own quotes, one right answer each, in no fixed place', () => {
    const places = new Set<number>();
    for (const path of paths) for (const n of CALL_MEETINGS) {
      const { deal } = playDeal(curriculum, path, () => 'elite', n);
      const said = new Set(deal.sessions.flatMap((session) => session.transcript.map((turn) => `${turn.speakerRole}: “${turn.content}”`)));
      const questions = callQuestions(curriculum, deal, n, name);
      expect(questions, path.where).toHaveLength(4);
      for (const question of questions.slice(0, 3)) {
        expect(question.options, path.where).toHaveLength(4);
        expect(new Set(question.options).size).toBe(4);
        expect(question.options.at(-1)).toBe(words.gap);
        for (const option of question.options.slice(0, 3)) expect(said.has(option), option).toBe(true);
        places.add(question.answer);
      }
    }
    expect([...places].sort()).toEqual([0, 1, 2]);
  });

  it('take an honest gap as the right answer when nobody proved it', () => {
    let gaps = 0;
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, (meeting) => (meeting === 4 || meeting === 6 ? 'weak' : 'elite'), 6);
      for (const question of callQuestions(curriculum, deal, 6, name).slice(0, -1)) {
        if (question.options[question.answer] !== words.gap) continue;
        gaps += 1;
        expect(question.why).toBe(words.honest);
      }
    }
    expect(gaps).toBeGreaterThan(paths.length);
  });
});

describe('once a deal reaches it', () => {
  it('is due straight after meetings 6 and 12, once each, and never on a deal that ended or moved on', () => {
    const { state, deal } = playDeal(curriculum, paths[0]!, () => 'elite', 6);
    expect([3, 6, 9, 12].map((n) => callDue(deal, n))).toEqual([null, 6, null, 12]);
    const made = recordCall(state, deal.id, { meeting: 6, call: 'commit', truth: 'best_case', backed: 2, of: 3 });
    expect(callDue(made.trajectories[0]!, 6)).toBeNull();
    // A call stands: a second one for the same meeting changes nothing.
    expect(recordCall(made, deal.id, { meeting: 6, call: 'best_case', truth: 'best_case', backed: 3, of: 3 })).toEqual(made);
    expect(callDue({ ...deal, ending: { kind: 'no_decision', meeting: 7, sessionId: 'x' } }, 6)).toBeNull();
    expect(callDue(playDeal(curriculum, paths[0]!, () => 'elite', 8).deal, 6)).toBeNull();
    expect(resetTrajectory(made, deal.id).trajectories[0]!.calls).toBeUndefined();
  });

  it('counts accuracy across deals', () => {
    const call = (made: (typeof CALLS)[number]) => ({ meeting: 6 as const, call: made, truth: 'best_case' as const, backed: 3, of: 3 });
    expect(forecastAccuracy([{ calls: [call('best_case')] }, { calls: [call('commit')] }, {}])).toEqual({ right: 1, of: 2 });
  });
});
