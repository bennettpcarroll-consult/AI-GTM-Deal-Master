import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { dealCalendar, leadTimes } from '../../src/lib/deal-calendar';
import { gradePlan, PLAN_MEETING, PLAN_STEPS, planDue, planOf, planRows, planSettled, type PlanStep } from '../../src/lib/mutual-plan';
import { allPaths } from '../../src/lib/paths';
import type { Trajectory } from '../../src/lib/store';
import { playDeal } from '../helpers/play-deal';

/**
 * The mutual plan (rigor audit 2026-12-21, wave 7): five rows in the buyers' own words, worked back from go-live. A step
 * placed too late moves the signature by the weeks the buyer said it takes, and the deal's calendar keeps that cost.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const RIGHT: PlanStep[] = ['signature', 'approvals', 'legal', 'test'];
const orders = PLAN_STEPS.flatMap((a) => PLAN_STEPS.filter((b) => b !== a).flatMap((b) => PLAN_STEPS.filter((c) => c !== a && c !== b).map((c) => [a, b, c, PLAN_STEPS.find((d) => ![a, b, c].includes(d))!] as PlanStep[])));

describe('mutual plan', () => {
  it('fills every row with words a buyer said in this deal, on every path', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', PLAN_MEETING);
      const said = new Set(deal.sessions.flatMap((session) => session.transcript.filter((turn) => turn.speaker === 'buyer').map((turn) => `${turn.speakerRole}:${turn.content}`)));
      const rows = planRows(deal, deal.sessions);
      expect(rows.map((row) => row.step).sort(), path.where).toEqual([...PLAN_STEPS].sort());
      expect(new Set(rows.map((row) => row.quote)).size, path.where).toBe(4);
      for (const row of rows) expect(said.has(`${row.owner}:${row.quote}`), `${path.where}: ${row.step}`).toBe(true);
    }
  });

  it('quotes the weeks a late step costs, so the seller can read the cost before choosing', () => {
    const NUMBER = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'];
    let checked = 0;
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', PLAN_MEETING);
      const lead = leadTimes(curriculum, deal);
      for (const [step, weeks] of [['legal', lead.paper_weeks], ['approvals', lead.decision_weeks]] as const) {
        const quote = planRows(deal, deal.sessions).find((row) => row.step === step)!.quote!;
        const said = [...quote.matchAll(/\b(\w+) weeks\b/gi)].map((match) => NUMBER.indexOf(match[1]!.toLowerCase())).filter((n) => n > 0);
        if (said.length !== 1 || /thirty days of notice/i.test(quote)) continue;
        expect(said[0], `${path.where}: ${quote}`).toBe(weeks);
        checked += 1;
      }
    }
    expect(checked / (paths.length * 2)).toBeGreaterThan(0.85);
  });

  it('leaves a row empty when nobody pinned it down', () => {
    const { deal } = playDeal(curriculum, paths[0]!, () => 'weak', 3);
    expect(planRows(deal, deal.sessions).every((row) => row.quote === null)).toBe(true);
  });

  it('never opens with the steps already in order, and shuffles them between deals', () => {
    const first = new Set(paths.map((path) => planRows({ id: path.where }, [])[0]!.step));
    expect(first.size).toBe(4);
  });

  it('holds the date only when legal and the test start before the approvals, and signature comes last', () => {
    for (const path of paths) {
      const lead = leadTimes(curriculum, path as unknown as Trajectory);
      for (const order of orders) {
        const plan = gradePlan(curriculum, path as unknown as Trajectory, order);
        const right = order[0] === 'signature' && order[1] === 'approvals';
        expect(plan.slip === 0, `${path.where}: ${order.join()}`).toBe(right);
        expect(Boolean(plan.late)).toBe(!right);
      }
      // The classic mistake: legal waits for the approvals, and costs exactly the weeks the buyer said legal takes.
      expect(gradePlan(curriculum, path as unknown as Trajectory, ['signature', 'legal', 'approvals', 'test'])).toMatchObject({ late: 'legal', slip: lead.paper_weeks });
    }
  });

  it('moves the signature on the deal calendar by those weeks, and it stays moved', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 9);
      const agreed = (order: PlanStep[]): Trajectory => ({ ...deal, sessions: deal.sessions.map((session, index) => (index === PLAN_MEETING - 1 ? { ...session, plan: gradePlan(curriculum, deal, order) } : session)) });
      const before = dealCalendar(curriculum, deal).signature!;
      expect(dealCalendar(curriculum, agreed(RIGHT)).signature, path.where).toBe(before);
      const slipped = agreed(['signature', 'legal', 'approvals', 'test']);
      expect(dealCalendar(curriculum, slipped).signature, path.where).toBe(before + leadTimes(curriculum, deal).paper_weeks);
    }
  });

  it('is asked for once a deal, as meeting 7 closes', () => {
    const { deal } = playDeal(curriculum, paths[0]!, () => 'elite', PLAN_MEETING);
    expect([1, 6, 7, 8, 12].filter((meeting) => planDue(deal, meeting))).toEqual([7]);
    const agreed = { sessions: deal.sessions.map((session, index) => (index === 6 ? { ...session, plan: gradePlan(curriculum, deal, RIGHT) } : session)) };
    expect(planOf(agreed)?.slip).toBe(0);
    expect(planDue(agreed, PLAN_MEETING)).toBe(false);
  });

  it('stops asking once only the steps that start together are left', () => {
    expect(planSettled([])).toBe(false);
    expect(planSettled(['signature'])).toBe(false);
    expect(planSettled(['signature', 'approvals'])).toBe(true);
    expect(planSettled(['signature', 'legal'])).toBe(false);
    expect(planSettled(['signature', 'legal', 'approvals'])).toBe(true);
  });

  it('says what a late step cost in plain words', () => {
    const { late, holds, ask, unknown } = curriculum.room.plan;
    for (const line of [...Object.values(late), holds, ask, unknown]) {
      expect(line).not.toMatch(/[!—]/);
      expect(line.split(/\s+/).length).toBeLessThanOrEqual(16);
    }
    for (const line of Object.values(late)) expect(line).toContain('{n} weeks');
  });
});
