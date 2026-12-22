import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRIEF_TABS, dealBrief, repeats, REPEATED_INTEL } from '../../src/lib/brief';
import { loadCompetition } from '../../src/lib/competition';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { allPaths } from '../../src/lib/paths';
import { addOrActivateTrajectory, emptyAppState } from '../../src/lib/store';
import { deriveDealTrophy } from '../../src/lib/trophy';
import { roomSource } from '../helpers/room';

/**
 * The Brief (Benney, 2026-12-06, after an outside VP-of-sales walkthrough: "we want to enable our sellers to know the
 * brief and deeply understand the strategic priorities up front. This is what a good salesperson does."). One hub,
 * open from day one on every path, one source for every surface that shows deal intel, and one set of components.
 */
const curriculum = loadCurriculum();
const competition = loadCompetition();
const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const pathState = (clusterId: string, verticalId: string, seatId?: string) =>
  addOrActivateTrajectory(emptyAppState(), clusterId as never, verticalId as never, [], undefined, seatId).trajectories[0]!;

describe('brief: open from day one on every path', () => {
  it('gives every path a full pre-call brief before its first step: account, situation, veto and the first meeting', () => {
    for (const { clusterId, verticalId, seatId, where } of allPaths(curriculum)) {
      const brief = dealBrief(curriculum, pathState(clusterId, verticalId, seatId), competition);
      expect(brief.account.name, where).toBeTruthy();
      expect(brief.account.situation.length, where).toBeGreaterThan(40);
      expect(brief.people.filter((person) => person.veto), `${where}: one veto holder`).toHaveLength(1);
      expect(brief.people.some((person) => person.pillar === 1), where).toBe(true);
      if (seatId) {
        // A company path's battlecards are all readable on a fresh path, the deal's rival first.
        expect(brief.company, where).not.toBeNull();
        expect(brief.company!.proven, where).toBe(0);
        expect(brief.company!.rivals.length, where).toBeGreaterThanOrEqual(2);
        if (brief.company!.rival) expect(brief.company!.rivals[0]!.rival.id, where).toBe(brief.company!.rival.id);
        for (const card of brief.company!.rivals) expect(card.counter && card.ask, `${where} vs ${card.rival.id}`).toBeTruthy();
      }
    }
  });

  it('sorts a case file’s evidence newest first', () => {
    const brief = dealBrief(curriculum, pathState('foundation_models', 'banking_fsi', 'mistral'), competition);
    const dates = brief.case!.evidence.map((fact) => fact.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('asks rivals from the seller’s side: a seat sharing a rival’s lane never argues the rival’s case', () => {
    // Outside audit 2026-12-06: Cohere's own question ("which could run on a frontier API?") read as a Mistral seller's trap.
    const brief = dealBrief(curriculum, pathState('foundation_models', 'banking_fsi', 'mistral'), competition);
    const cohere = brief.company!.rivals.find((card) => card.rival.id === 'cohere')!;
    expect(cohere.ask).not.toMatch(/frontier API/i);
  });
});

describe('brief: one hub, one source, one set of components', () => {
  it('navigates Deal · Skills · Settings (Round 9: the path and the brief are one deal page), with Account and Pitch as the Brief tabs (Round 13: Rivals are Skills modules)', () => {
    const shell = read('src/components/app-shell.tsx');
    const labels = [...shell.matchAll(/label: '([A-Za-z]+)', icon/g)].map((match) => match[1]);
    expect(labels).toEqual(['Deal', 'Skills', 'Settings']);
    // The Brief stays open from day one, one tap from the deal card, and lights the Deal tab.
    expect(shell).toMatch(/also: \['\/brief', '\/cases'\]/);
    // Round 13 (T6): the rivals, the old Competition route and the field-signal list fold into Skills and light its tab.
    expect(shell).toMatch(/also: \['\/reps', '\/competition', '\/signals'\]/);
    // Round 13, T5: the intel chips left the Deal page; the account brief stays one tap from it, now a drawer on the
    // deal card's spine with a link to the full brief (Deal Pulse, 2026-12-15).
    expect(read('src/components/deal-card.tsx')).toContain('href="/brief"');
    expect(BRIEF_TABS.map((tab) => tab.label)).toEqual(['Account', 'Pitch']);
    for (const page of ['src/app/brief/page.tsx', 'src/app/brief/pitch/page.tsx']) expect(read(page), page).toContain('<BriefTabs');
    // The old routes only forward, so bookmarks keep working (blueprint audit 2026-12-09).
    for (const page of ['src/app/competition/page.tsx', 'src/app/brief/rivals/page.tsx', 'src/app/signals/page.tsx']) expect(read(page), page).toMatch(/router\.replace\('\/skills'\)/);
  });

  it('keeps the brief out of Skills and retires the case page into the Brief', () => {
    const skills = read('src/app/skills/page.tsx');
    expect(skills).not.toMatch(/IntegratedBriefView|BriefChapterBody|setTab\('brief'\)/);
    expect(read('src/app/cases/page.tsx')).toContain("router.replace('/brief')");
  });

  it('draws every deal-intel surface from dealBrief: Brief, the deal card and the room sheet', () => {
    for (const file of ['src/app/brief/page.tsx', 'src/components/deal-card.tsx', 'src/components/brief/brief-sheet.tsx']) expect(read(file), file).toContain('dealBrief(');
    expect(read('src/app/path/page.tsx')).toContain('<DealCard');
    expect(roomSource()).toContain('<BriefSheet');
    // The room sheet holds the room's keys while open, so reading never plays a move.
    expect(read('src/components/brief/brief-sheet.tsx')).toContain('stopImmediatePropagation');
  });

  it('marks the veto with the one VetoBadge, and status pills never wrap', () => {
    expect(read('src/components/brief/brief-people.tsx')).toContain('<VetoBadge');
    for (const file of ['src/app/path/page.tsx', 'src/app/brief/page.tsx']) expect(read(file), file).not.toMatch(/text-leak-ink">Veto|t-label text-slate">Veto/);
    expect(read('src/components/veto-badge.tsx')).toContain('whitespace-nowrap');
    expect(read('src/components/ui.tsx')).toMatch(/export function StatusPill[\s\S]*?whitespace-nowrap/);
  });

  it('builds each battlecard from that rival’s own lines: no seat-wide line repeats inside the card', () => {
    const page = read('src/lib/modules.ts');
    expect(page).not.toMatch(/seat\.wins|seat\.exposed/);
    // The narrative is said once across the Brief: on Pitch, never again on Rivals (blueprint audit 2026-12-09).
    expect(page).not.toContain('Own the narrative');
    expect(read('src/app/brief/pitch/page.tsx')).toContain('Own the narrative');
  });

  /**
   * Brief tab pass (Benney, 2026-12-09: "yes" to reordering Account). The account leads with the thesis and an at-a-glance
   * row (deal value, who can stop it, main rival), the play comes next with its evidence folded, and nothing is said twice.
   */
  it('says each account fact once: no intel line repeats the situation unless it adds a figure', () => {
    for (const { clusterId, verticalId, seatId, where } of allPaths(curriculum)) {
      const { account } = dealBrief(curriculum, pathState(clusterId, verticalId, seatId), competition);
      for (const line of account.intel) {
        if (repeats(account.situation, line) < REPEATED_INTEL) continue;
        expect(line, `${where}: intel repeats the situation without a new figure`).toMatch(/\d/);
      }
    }
  });

  it('leads Account with the glance row, then the play, then the people; the disclaimer once', () => {
    const page = read('src/app/brief/page.tsx');
    for (const label of ["'Deal value'", "'Who can stop it'", "'Main rival'"]) expect(page).toContain(label);
    const order = ['aria-label="Account"', '<CasePlay', 'aria-label="The people"'].map((marker) => page.indexOf(marker));
    expect(order.every((at) => at > 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    // The evidence folds behind the play, and modelled_on only shows when the account carries no disclosure.
    expect(page).toMatch(/<details[\s\S]*The evidence/);
    expect(page).toContain('{!disclosed && ');
  });

  it('leads Pitch proof with customer stories, three newest facts, the rest folded; exposure is not the rival label', () => {
    const page = read('src/app/brief/pitch/page.tsx');
    expect(page.indexOf('<FieldSignalCard')).toBeLessThan(page.indexOf('<FactLink'));
    expect(page).toContain('const PROOF_SHOWN = 3');
    expect(page).toContain('More proof (');
    expect(page).not.toContain('hit you on');
  });

  it('names each trophy plate as its pillar is named on the path', () => {
    const trophy = deriveDealTrophy(curriculum, pathState('foundation_models', 'banking_fsi', 'mistral'));
    expect(trophy.plates.map((plate) => plate.pillarTitle)).toEqual(([1, 2, 3, 4] as const).map((tier) => curriculum.rubrics[tier].role_title));
  });

  it('surfaces inline verifiable ProvenanceChip citations on Brief Account, Pitch facts/signals, and Skills modules (Wave 3)', () => {
    expect(read('src/components/provenance-chip.tsx')).toContain('data-provenance-chip');
    expect(read('src/app/brief/page.tsx')).toContain('<ProvenanceChip');
    expect(read('src/app/skills/module/page.tsx')).toContain('<ProvenanceChip');
    expect(read('src/components/fact-link.tsx')).toContain('data-provenance-chip');
    expect(read('src/components/field-signal.tsx')).toContain('data-provenance-chip');
  });
});
