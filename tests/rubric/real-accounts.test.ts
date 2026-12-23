import { describe, expect, it } from 'vitest';
import { dealBrief } from '../../src/lib/brief';
import { staleCitedFacts } from '../../src/lib/curriculum/cited-fact';
import { accountId, dealAccount, loadCurriculum } from '../../src/lib/curriculum/load';
import { loadCompetition } from '../../src/lib/competition';
import { buildDealCatalog } from '../../src/lib/deal-catalog';
import { allPaths } from '../../src/lib/paths';
import type { Trajectory } from '../../src/lib/store';

/**
 * Real accounts (Benney, 2026-12-23: "if any prospective user signs up and gets a dummy account with a fake name,
 * they're going to churn"). Every deal a learner can open is played on a real company with a cited public record, and
 * what is simulated is labelled as simulated.
 */
const curriculum = loadCurriculum();
const catalog = buildDealCatalog(curriculum, loadCompetition());
/** Every deal a company can open, and every path played without one. */
const paths = [...allPaths(curriculum), ...catalog.map((deal) => ({ where: deal.key, clusterId: deal.clusterId, verticalId: deal.verticalId, seatId: deal.seatId }))];
/** Names we made up once. They never come back. */
const INVENTED = /\b(northbridge|harbourline|acme|contoso|globex|initech)\b/i;
/** A description where a name belongs: "Federal agency", "A Tier-1 bank". */
const GENERIC = /^(an?|the)\s|\b(tier-1|agency|company|insurer|retailer)$/i;

const brief = (deal: { clusterId: Trajectory['clusterId']; verticalId: Trajectory['verticalId']; seatId?: string }) =>
  dealBrief(curriculum, { id: 'x', clusterId: deal.clusterId, verticalId: deal.verticalId, ...(deal.seatId ? { seatId: deal.seatId } : {}), createdAt: '2026-12-23T00:00:00.000Z', sessions: [], drills: {}, boss: {} });

describe('real accounts', () => {
  it('plays every deal on a named company, never an industry or a description', () => {
    const industries = new Set(Object.values(curriculum.verticals).flatMap((vertical) => [vertical.short_name, vertical.display_name]));
    for (const deal of catalog) {
      expect(industries.has(deal.accountName), `${deal.key} shows "${deal.accountName}"`).toBe(false);
      expect(deal.accountName, deal.key).not.toMatch(GENERIC);
    }
    for (const path of paths) expect(dealAccount(curriculum, path.clusterId, path.verticalId, path.seatId).name, path.where).toBeTruthy();
  });

  it('never brings an invented company back', () => {
    const { accounts, arcs, scenarios, seatDeals } = curriculum;
    for (const [id, item] of Object.entries({ ...scenarios, ...arcs, ...accounts, ...seatDeals })) expect(JSON.stringify(item).match(INVENTED)?.[0], id).toBeUndefined();
  });

  it('backs every deal with at least two cited public facts, apart from the simulated setup', () => {
    for (const path of paths) {
      const { account, case: caseFile } = brief(path);
      expect(account.record.length + (caseFile?.evidence.length ?? 0), path.where).toBeGreaterThanOrEqual(2);
      expect(account.disclosure, path.where).toMatch(/^Simulation\. Public facts are cited; .+ invented\.$/);
    }
  });

  it('says a setup is simulated before it says anything about the company', () => {
    for (const path of paths) {
      const { account, case: caseFile } = brief(path);
      if (!caseFile) expect(account.situation, path.where).toMatch(/^In this simulation, /);
    }
  });

  it('keeps the setup in step with the deal: the premise is the scenario told in the company’s name', () => {
    // The figures the buyers quote come from the scenario, so a premise with another number contradicts the room.
    for (const account of Object.values(curriculum.accounts)) {
      for (const deal of account.deals) {
        if (curriculum.arcs[deal.scenario]) continue;
        const scenario = JSON.stringify(curriculum.scenarios[deal.scenario]);
        for (const figure of deal.premise.match(/\d[\d,.]*\d/g) ?? []) expect(scenario.includes(figure), `${account.id} ${deal.scenario}: ${figure}`).toBe(true);
      }
    }
  });

  it('keeps every fact short, sourced and freshly checked', () => {
    const { recheck_days: recheckDays } = loadCompetition();
    for (const account of Object.values(curriculum.accounts)) {
      for (const fact of account.facts) expect(fact.text.split(/\s+/).length, `${account.id}: "${fact.text}"`).toBeLessThanOrEqual(18);
      expect(staleCitedFacts(account.id, account.facts, new Date(), recheckDays)).toEqual([]);
    }
  });

  it('plays every company in the registry', () => {
    const played = new Set(paths.map((path) => accountId(dealAccount(curriculum, path.clusterId, path.verticalId, path.seatId).name!)));
    expect(Object.keys(curriculum.accounts).filter((id) => !played.has(id))).toEqual([]);
  });
});
