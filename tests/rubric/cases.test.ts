import { describe, expect, it } from 'vitest';
import { loadCases, staleCaseFacts } from '../../src/lib/cases';
import { loadCompetition, seatById } from '../../src/lib/competition';
import { arcFor, loadCurriculum } from '../../src/lib/curriculum/load';

const curriculum = loadCurriculum();
const competition = loadCompetition();
const cases = loadCases();
const words = (text: string) => text.trim().split(/\s+/).length;

describe('case files: bespoke deals up front, every claim cited (Benney, 2026-12-05)', () => {
  it('belongs to a real seat, and a live case opens that seat’s own arc on its industry', () => {
    for (const item of cases) {
      expect(seatById(competition, item.cluster, item.seat), item.id).toBeDefined();
      if (item.status !== 'live') continue;
      expect(item.vertical, `${item.id}: a live case names its industry`).toBeDefined();
      const arc = arcFor(curriculum, item.cluster, item.vertical!, item.seat);
      expect(arc?.seat, `${item.id}: no company arc to play`).toBe(item.seat);
      expect(arc?.account.name, item.id).toBe(item.title);
    }
  });

  it('says what a case is modelled on and that its people are not real', () => {
    for (const item of cases) expect(item.modelled_on, item.id).toMatch(/fictional|No real/);
  });

  it('keeps facts short, dated, sourced over https and recently checked', () => {
    for (const item of cases) for (const fact of item.facts) expect(words(fact.text), `${item.id}: ${fact.text}`).toBeLessThanOrEqual(18);
    expect(staleCaseFacts(cases, new Date(), competition.recheck_days)).toEqual([]);
  });

  it('never repeats a move or a fact line across cases', () => {
    const lines = cases.flatMap((item) => [...item.moves, item.play, item.situation]);
    expect(new Set(lines).size).toBe(lines.length);
  });
});
