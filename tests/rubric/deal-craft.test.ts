import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { betweenCast } from '../../src/components/room/between-meetings';
import { winReview } from '../../src/components/win-review';
import { EVENT_MEETINGS } from '../../src/lib/between';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import type { Tier } from '../../src/lib/curriculum/ids';
import { dealEconomics } from '../../src/lib/deal-economics';
import { firstWords } from '../../src/lib/mutual-plan';
import { dealNames, dealPeople } from '../../src/lib/deal-people';
import { dealTeam } from '../../src/lib/deal-team';
import { CALL_MEETINGS, callQuestions, vpReply } from '../../src/lib/forecast-call';
import { allPaths } from '../../src/lib/paths';
import { playDeal } from '../helpers/play-deal';

/**
 * Deal craft (2026-12-26): the moments between meetings are people, not forms. The VP you answer to is one person all
 * deal and answers you back, a won deal ends on its own page, and whoever a screen is about is on it by face.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const read = (file: string) => readFileSync(file, 'utf8');
const BROKEN = /[{}—]|undefined|null|NaN/;

describe('your team', () => {
  it('is the same three people in all four pillars, and none of them is a buyer', () => {
    for (const path of paths) {
      const teams = ([1, 2, 3, 4] as Tier[]).map((tier) => dealTeam(curriculum, path, tier).ordered.map((member) => member.portraitId).join());
      expect(new Set(teams).size, path.where).toBe(1);
      const team = new Set(dealTeam(curriculum, path, 1).ordered.map((member) => member.src));
      const { deal } = playDeal(curriculum, path, () => 'elite', 12);
      for (const person of dealPeople(curriculum, deal)) expect(team.has(person.face!.src!), `${path.where} ${person.name}`).toBe(false);
    }
  });
});

describe('the forecast call', () => {
  it('gets an answer from the VP to everything you could say, on every path', () => {
    for (const path of paths) for (const meeting of CALL_MEETINGS) for (const soft of [false, true]) {
      const { deal } = playDeal(curriculum, path, (n) => (soft && (n === 4 || n === 6) ? 'weak' : 'elite'), meeting);
      if (deal.ending) continue;
      const named = dealNames(curriculum, deal);
      const name = (role: string) => named(role).name;
      const said: string[] = [];
      for (const question of callQuestions(curriculum, deal, meeting, name)) {
        expect(question.evidence, path.where).toHaveLength(question.options.length);
        for (const evidence of question.evidence) if (evidence) expect(named(evidence.role).face, `${path.where} ${evidence.role}`).not.toBeNull();
        const replies = question.options.map((_, picked) => vpReply(curriculum, question, picked, name));
        for (const reply of replies) expect(reply, path.where).not.toMatch(BROKEN);
        // A wrong answer is never met with the words for a right one.
        expect(replies.filter((reply) => reply === replies[question.answer]), path.where).toHaveLength(1);
        said.push(replies[question.answer]!);
      }
      expect(new Set(said).size, path.where).toBe(said.length);
    }
  });

  it('is its own scene, never the quiz screen', () => {
    const recap = read('src/app/recap/[tier]/recap-page.tsx');
    expect(recap).toContain('<ForecastCallScene');
    expect(recap).toContain('data-review-people');
    const scene = read('src/components/room/forecast-call-scene.tsx');
    expect(scene).toContain('members.rvp');
    for (const source of [recap, scene]) expect(source).not.toContain('question-flow');
  });
});

describe('a won deal', () => {
  it('ends on its money, its signer and the buyers’ own words, on every path', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite');
      expect(deal.finalReview?.passed, path.where).toBe(true);
      const review = winReview(curriculum, deal);
      expect(review.late, path.where).toBe(false);
      expect(review.amount!.three, path.where).toMatch(/^A\$/);
      expect(review.people[0]!.speaker, path.where).toBe(review.signer);
      expect(review.people.length, path.where).toBeGreaterThanOrEqual(2);
      // The signature is drawn for whoever the stated limits put it with. A title no buyer put a name to has no face.
      for (const person of review.people.slice(1)) expect(person.face, `${path.where} ${person.name}`).not.toBeNull();
      const { yearOneK, signingLimitK } = dealEconomics(curriculum, deal);
      const stated = firstWords(deal.sessions, 'economic_buyer')!.speakerRole;
      if (signingLimitK !== null && yearOneK > signingLimitK) expect(review.signer, path.where).not.toBe(stated);
      expect(deal.sessions.some((session) => session.transcript.some((turn) => turn.speaker === 'buyer' && turn.content === review.said!.quote)), path.where).toBe(true);
      expect(review.said!.face, path.where).not.toBeNull();
      expect(review.facts.map((fact) => fact.value).join(' '), path.where).not.toMatch(BROKEN);
    }
  });

  it('says so when it signed past the quarter, and when price was given away', () => {
    const { deal } = playDeal(curriculum, paths[0]!, () => 'elite');
    const late = { ...deal, between: EVENT_MEETINGS.map((meeting) => ({ meeting, picked: 'champion' as const, cold: [] })) };
    const review = winReview(curriculum, late);
    expect(review.late).toBe(true);
    expect(review.facts.find((fact) => fact.id === 'quarter')).toMatchObject({ good: false });
    const conceded = { ...deal, sessions: deal.sessions.map((session, index) => (index === 8 ? { ...session, price: { answer: 'conceded' as const, pct: 15 } } : session)) };
    expect(winReview(curriculum, conceded).facts[0]).toMatchObject({ value: '15% given away', good: false });
  });

  it('is what the final review and the Deal page both show, and nothing promises a certificate', () => {
    for (const file of ['src/app/review/page.tsx', 'src/app/path/page.tsx']) expect(read(file), file).toContain('<WinReview');
    const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? files(join(dir, name)) : [join(dir, name)]));
    for (const file of files('src').filter((name) => name.endsWith('.tsx'))) expect(read(file), file).not.toMatch(/certificate/i);
  });
});

describe('between meetings', () => {
  it('draws all three people the events are about, on every path', () => {
    for (const path of paths) for (const meeting of EVENT_MEETINGS) {
      const { faces } = betweenCast(playDeal(curriculum, path, () => 'elite', meeting - 1).deal, meeting);
      expect(faces.champion, `${path.where} ${meeting}`).not.toBeNull();
      expect(faces.target, `${path.where} ${meeting}`).not.toBeNull();
      // Legal can be somebody no buyer has named yet; then the note says "Their legal team" and draws nobody.
      if (betweenCast(playDeal(curriculum, path, () => 'elite', meeting - 1).deal, meeting).people.legal) expect(faces.legal, `${path.where} ${meeting}`).not.toBeNull();
    }
  });
});
