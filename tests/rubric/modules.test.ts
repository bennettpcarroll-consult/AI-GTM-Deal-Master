import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { ALL_VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { catalogueFor, moduleForMeeting, moduleOutcome } from '../../src/lib/modules';
import { allPaths } from '../../src/lib/paths';
import { loadRegion, rulesFor } from '../../src/lib/region';
import type { Trajectory } from '../../src/lib/store';
import { roomSource } from '../helpers/room';

/**
 * Round 13 (Benney, 2026-12-14): Skills is the market. Regulation, competition and how each industry buys are
 * training modules (read, three decisions, one line to carry into the room), on every path and every industry,
 * with Australian rules for every industry, each dated and cited.
 */
const curriculum = loadCurriculum();
const pack = loadRegion();
const trajectoryFor = (path: ReturnType<typeof allPaths>[number]) =>
  ({ id: path.where, clusterId: path.clusterId, verticalId: path.verticalId, ...(path.seatId ? { seatId: path.seatId } : {}), createdAt: 0, sessions: [], drills: {}, boss: {} }) as unknown as Trajectory;

describe('Round 13: Skills is the market', () => {
  it('gives every industry at least three Australian rules, each dated, sourced and checked', () => {
    expect(pack.region).toBe('AU');
    for (const id of ALL_VERTICAL_IDS) {
      const rules = rulesFor(id, pack);
      expect(rules.length, id).toBeGreaterThanOrEqual(3);
      expect(pack.industries[id]?.carry, `${id} carry`).toBeTruthy();
      for (const rule of rules) {
        expect(rule.date, `${rule.id} date`).toMatch(/^\d{4}-\d{2}(-\d{2})?$/);
        expect(rule.checked, `${rule.id} checked`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(rule.source.url, `${rule.id} source`).toMatch(/^https:\/\//);
      }
    }
  });

  it('gives every path a regulation and a market module for every industry, and a rival module wherever it has a company', () => {
    for (const path of allPaths(curriculum)) {
      const catalogue = catalogueFor(curriculum, trajectoryFor(path));
      expect(catalogue.regulation.length, path.where).toBe(ALL_VERTICAL_IDS.length);
      expect(catalogue.market.length, path.where).toBe(ALL_VERTICAL_IDS.length);
      expect(catalogue.regulation[0]?.id, path.where).toBe(`regulation:${path.verticalId}`);
      if (path.seatId) expect(catalogue.competition.length, path.where).toBeGreaterThan(0);
    }
  });

  it('makes every module a read, three decisions with three distinct options, and one line to carry', () => {
    const answers = new Set<number>();
    for (const path of allPaths(curriculum)) {
      const catalogue = catalogueFor(curriculum, trajectoryFor(path));
      for (const item of [...catalogue.competition, ...catalogue.regulation, ...catalogue.market]) {
        expect(item.read.length, item.id).toBeGreaterThan(0);
        expect(item.decisions.length, item.id).toBe(3);
        expect(item.carry.trim().length, item.id).toBeGreaterThan(0);
        for (const decision of item.decisions) {
          expect(new Set(decision.options).size, `${item.id} ${decision.id}`).toBe(3);
          const keys = decision.options.map((option) => option.toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim());
          for (const a of keys) for (const b of keys) if (a !== b) expect(a.includes(b), `${item.id} ${decision.id}: "${a}" repeats "${b}"`).toBe(false);
          expect(decision.answer, `${item.id} ${decision.id}`).toBeLessThan(decision.options.length);
          answers.add(decision.answer);
        }
      }
    }
    // The right answer is not always in the same slot.
    expect(answers.size).toBe(3);
  });

  it('names one module for the next meeting on every path', () => {
    for (const path of allPaths(curriculum)) {
      const trajectory = trajectoryFor(path);
      expect(moduleForMeeting(curriculum, trajectory, ['paper_process']), path.where).toBeDefined();
      expect(moduleForMeeting(curriculum, trajectory, ['economic_buyer'])?.kind, path.where).toBe('market');
    }
  });

  it('keeps Skills to the modules: no trophies, equity chart, six-axis, dossier or Practice families', () => {
    const skills = readFileSync('src/app/skills/page.tsx', 'utf8');
    for (const gone of ['DealEquityChart', 'SixAxisDiagnostic', 'ProofDossier', '@/lib/awards', "President's Club"]) {
      expect(skills, gone).not.toContain(gone);
    }
    expect(skills).toContain('data-shelf');
    expect(existsSync('src/app/skills/module/page.tsx')).toBe(true);
  });

  it('wires the module both ways: the deal card and huddle name it, the debrief credits it or sends you back to it', () => {
    const card = readFileSync('src/components/deal-card.tsx', 'utf8');
    expect(card).toContain('moduleForMeeting(');
    const room = roomSource();
    for (const mark of ['data-huddle-module', 'huddle_carry', 'data-module-paid', 'data-module-replay', 'moduleOutcome(']) expect(room, mark).toContain(mark);
  });

  it('pays a module only when it was played and its signal proven, and sends a missed one back', () => {
    const [item] = catalogueFor(curriculum, trajectoryFor(allPaths(curriculum)[0]!)).market;
    expect(moduleOutcome(item, [item!.signal], () => true, true)).toBe('paid');
    expect(moduleOutcome(item, [item!.signal], () => true, false)).toBeNull();
    expect(moduleOutcome(item, [item!.signal], () => false, true)).toBe('replay');
    expect(moduleOutcome(item, [], () => false, true)).toBeNull();
  });

  it('folds the reference routes into Skills, drops the reps trust line and shows Australian sellers no foreign-law cards', async () => {
    for (const page of ['src/app/competition/page.tsx', 'src/app/brief/rivals/page.tsx', 'src/app/signals/page.tsx']) expect(readFileSync(page, 'utf8'), page).toContain("router.replace('/skills')");
    expect(readFileSync('src/app/reps/page.tsx', 'utf8')).not.toMatch(/Trust \{result\.trust\}%/);
    const { loadAcumen, pickAcumenCards } = await import('../../src/lib/acumen');
    const pack = loadAcumen();
    const shown = pickAcumenCards(pack, { clusterId: 'foundation_models', verticalId: 'banking_fsi' }, 'au', pack.cards.length);
    expect(shown.some((card) => card.region && card.region !== 'AU')).toBe(false);
    expect(pack.cards.some((card) => card.region === 'EU')).toBe(true);
  });
});
