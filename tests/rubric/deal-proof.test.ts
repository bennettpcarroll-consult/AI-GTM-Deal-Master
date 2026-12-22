import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { dealFilm, dealProof, practiseNext } from '../../src/lib/deal-proof';
import { gradePlan } from '../../src/lib/mutual-plan';
import { allPaths } from '../../src/lib/paths';
import type { Trajectory } from '../../src/lib/store';
import { playDeal } from '../helpers/play-deal';

/**
 * Proof to share (rigor audit 2026-12-21, wave 7). The plan's own test: a sales manager can read one page and name what
 * the seller should practise next. So the page always has that answer, and it never quotes anyone who did not say it.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const miss = (failure: string) => ({ beatId: `b-${failure}`, skillId: curriculum.skills[0]!.id, failure });
const withMisses = (deal: Trajectory, at: Record<number, string[]>): Trajectory => ({
  ...deal,
  sessions: deal.sessions.map((session, index) => (at[index + 1] ? { ...session, misses: at[index + 1]!.map(miss) } : session))
});

describe('the deal brief', () => {
  it('quotes only what a buyer said in this deal, and never the same line twice', () => {
    for (const path of paths) for (const held of [6, 9, 12]) {
      const { deal } = playDeal(curriculum, path, () => 'elite', held);
      const said = new Set(deal.sessions.flatMap((session) => session.transcript.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.content)));
      const proof = dealProof(curriculum, deal);
      expect(proof.plan.rows.map((row) => row.step)).toEqual(['test', 'legal', 'approvals', 'signature']);
      expect(proof.said, path.where).toHaveLength(4);
      const quotes = [...proof.plan.rows.map((row) => row.quote!), ...proof.said.map((row) => row.quote!)];
      for (const quote of quotes) expect(said.has(quote), `${path.where}: ${quote}`).toBe(true);
      expect(new Set(quotes).size, `${path.where}\n${quotes.join('\n')}`).toBe(quotes.length);
      expect(proof.price, path.where).not.toBeNull();
      // The page names the person who said they sign, never whoever spoke about the budget last.
      expect(proof.signer?.by, path.where).toBe(proof.plan.rows.find((row) => row.step === 'signature')!.owner);
    }
  });

  it('names the miss seen in the most meetings, and which meetings', () => {
    const { deal } = playDeal(curriculum, paths[0]!, () => 'elite', 6);
    const [often, once] = Object.keys(curriculum.failureModes) as [string, string];
    const read = practiseNext(curriculum, withMisses(deal, { 2: [once], 3: [often], 5: [often, often] }));
    expect(read).toEqual({ label: curriculum.failureModes[often]!.label, next: curriculum.failureModes[often]!.next_time, meetings: [3, 5] });
  });

  it('then reads price, the plan, the forecast and thin proof, in that order', () => {
    const words = curriculum.room.deal_brief.practise;
    const { deal } = playDeal(curriculum, paths[0]!, () => 'elite', 12);
    expect(practiseNext(curriculum, deal)).toBeNull();
    const wrong: Trajectory = { ...deal, calls: [{ meeting: 6, call: 'commit', truth: 'best_case', backed: 3, of: 3 }] };
    expect(practiseNext(curriculum, wrong)).toMatchObject({ label: words.call.label, meetings: [6] });
    const late: Trajectory = { ...wrong, sessions: wrong.sessions.map((session, index) => (index === 6 ? { ...session, plan: gradePlan(curriculum, deal, ['legal', 'signature', 'approvals', 'test']) } : session)) };
    expect(practiseNext(curriculum, late)).toMatchObject({ label: words.plan.label, meetings: [7] });
    const cheap: Trajectory = { ...late, sessions: late.sessions.map((session, index) => (index === 4 ? { ...session, price: { answer: 'conceded', pct: 10 } } : session)) };
    expect(practiseNext(curriculum, cheap)).toMatchObject({ label: words.price.label, meetings: [5] });
    expect(practiseNext(curriculum, playDeal(curriculum, paths[0]!, () => 'elite', 2).deal)).toMatchObject({ meetings: [] });
  });

  it('prints alone, and is opened from the review and from a finished deal', () => {
    const page = readFileSync('src/app/deal/page.tsx', 'utf8');
    expect(page).toContain('print-memo');
    expect(page.indexOf('data-practise')).toBeLessThan(page.indexOf('words.price_title'));
    for (const from of ['src/app/recap/[tier]/recap-page.tsx', 'src/app/path/page.tsx']) expect(readFileSync(from, 'utf8'), from).toContain('href="/deal"');
    expect(readFileSync('src/app/recap/[tier]/recap-page.tsx', 'utf8')).not.toContain('Deal memo');
  });
});

describe('the deal film', () => {
  it('shows every meeting held, with the events before it and the call after it', () => {
    const { deal } = playDeal(curriculum, paths[0]!, (meeting, held) => (meeting === 3 && held === 2 ? 'trap' : 'elite'), 12);
    const played: Trajectory = {
      ...deal,
      between: [{ meeting: 5, picked: 'champion', cold: [] }],
      calls: [{ meeting: 6, call: 'best_case', truth: 'best_case', backed: 3, of: 3 }]
    };
    const film = dealFilm(curriculum, played);
    expect(film.filter((frame) => frame.kind === 'meeting')).toHaveLength(deal.sessions.filter((session) => session.mode === 'drill').length);
    const order = film.map((frame) => `${frame.kind} ${frame.n}`);
    expect(order[order.indexOf('meeting 5') - 1]).toBe('between 5');
    expect(order[order.lastIndexOf('meeting 6') + 1]).toBe('call 6');
    expect(new Set(film.map((frame) => frame.key)).size).toBe(film.length);
    for (const frame of film) if (frame.kind === 'meeting') expect(frame.title).not.toBe('');
  });

  it('dates the week the signature moved to the meeting that moved it', () => {
    const { deal } = playDeal(curriculum, paths[0]!, () => 'elite', 8);
    const before = dealFilm(curriculum, deal);
    const film = dealFilm(curriculum, { ...deal, between: [{ meeting: 5, picked: 'rival', cold: [] }] });
    const moved = (frames: typeof film, n: number) => frames.flatMap((frame) => (frame.kind === 'meeting' && frame.n === n ? [frame.moved] : []))[0]!;
    expect(moved(film, 5)).toBe(moved(before, 5) + 1);
  });

  it('is read only', () => {
    const page = readFileSync('src/app/deal/page.tsx', 'utf8');
    expect(page).not.toMatch(/\bupdate\b/);
    const { deal } = playDeal(curriculum, paths[0]!, () => 'elite', 12);
    const copy = structuredClone(deal);
    dealFilm(curriculum, deal);
    dealProof(curriculum, deal);
    expect(deal).toEqual(copy);
  });
});
