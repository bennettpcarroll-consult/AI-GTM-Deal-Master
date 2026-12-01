import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import {
  briefingSignals,
  filterSignals,
  loadFieldSignals,
  matchSignals,
  planForPath,
  staleSignals,
  wordCount,
  type FieldSignal
} from '../../src/lib/field-signals';

/**
 * Field signals are real, dated, cited customer proof (Benney, 2026-11-29): brief, clearly
 * referenced, searchable and kept fresh. This gate keeps every card short and sourced, flags
 * stale entries in CI, and checks that every drill on every path resolves a signal.
 */
const curriculum = loadCurriculum();
const registry = loadFieldSignals();
const { signals } = registry;
const skillIds = new Set(curriculum.skills.map((skill) => skill.id));

describe('field signal registry', () => {
  it('keeps every card short, sourced and unique', () => {
    expect(new Set(signals.map((signal) => signal.id)).size).toBe(signals.length);
    // One page can name several customers (a vendor's roundup), but never the same customer twice in a layer. A page may
    // prove two layers at once (Avantia runs Gemini, the model, on Google Cloud, the platform).
    expect(new Set(signals.map((signal) => `${signal.source.url} ${signal.customer} ${signal.cluster}`)).size).toBe(signals.length);
    for (const signal of signals) {
      expect(wordCount(signal.headline), signal.id).toBeLessThanOrEqual(12);
      expect(signal.headline, signal.id).not.toMatch(/[—–]/);
      // A win names the buyer; a market shift may lead with the vendor.
      const named = signal.kind === 'shift' || signal.kind === 'governance' ? [signal.customer, signal.vendor] : [signal.customer];
      expect(named.some((name) => signal.headline.includes(name.split(/[ ,]/)[0]!)), `${signal.id} names who did it`).toBe(true);
      for (const skill of signal.skills) expect(skillIds.has(skill), `${signal.id} skill ${skill}`).toBe(true);
    }
  });

  it('has nothing stale: every signal is recent, checked within the re-check window, and not future dated', () => {
    expect(staleSignals(registry, new Date())).toEqual([]);
  });

  it('flags old, unchecked and future entries', () => {
    const sample: FieldSignal = { ...signals[0]!, date: '2020-01', checked: '2020-01-01' };
    const future: FieldSignal = { ...signals[0]!, id: 'future', date: '2030-01' };
    const reasons = staleSignals({ ...registry, signals: [sample, future] }, new Date('2026-11-29T00:00:00Z')).map((report) => report.reason);
    expect(reasons.some((reason) => reason.includes('months ago'))).toBe(true);
    expect(reasons.some((reason) => reason.includes('last checked'))).toBe(true);
    expect(reasons.some((reason) => reason.includes('future'))).toBe(true);
  });

  it('covers most layer and vertical pairs directly, and every layer', () => {
    const pairs = new Set(signals.filter((signal) => signal.vertical).map((signal) => `${signal.cluster}__${signal.vertical}`));
    expect(pairs.size).toBeGreaterThanOrEqual(25);
    for (const clusterId of CLUSTER_IDS) expect(signals.some((signal) => signal.cluster === clusterId), clusterId).toBe(true);
  });
});

describe('field signal matching', () => {
  it('prefers layer + vertical + skill, then layer + vertical, then layer + skill', () => {
    const matches = matchSignals(signals, { clusterId: 'vertical_agents', verticalId: 'banking_fsi', skills: ['business_case'] });
    expect(matches[0]!.cluster).toBe('vertical_agents');
    expect(matches[0]!.vertical).toBe('banking_fsi');
    expect(matches[0]!.skills).toContain('business_case');
    const firstOther = matches.findIndex((signal) => signal.vertical !== 'banking_fsi');
    if (firstOther >= 0) expect(matches.slice(firstOther).every((signal) => signal.vertical !== 'banking_fsi' && signal.skills.includes('business_case'))).toBe(true);
    expect(matches.every((signal) => signal.cluster === 'vertical_agents')).toBe(true);
  });

  it('gives every briefing and all 12 drills on all 30 paths their own card: none repeats on a path', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const where = `${clusterId} x ${verticalId}`;
        const plan = planForPath(signals, curriculum, { clusterId, verticalId });
        expect(plan.briefing.length, `${where} briefing`).toBeGreaterThan(0);
        const drillCards = TIERS.flatMap((tier) => curriculum.rubrics[tier].drills.map((_, index) => plan.drills[`${tier}-d${index + 1}`]));
        expect(drillCards.every(Boolean), `${where} every drill has a card`).toBe(true);
        const ids = [...plan.briefing, ...drillCards].map((signal) => signal!.id);
        expect(new Set(ids).size, `${where} no repeats`).toBe(ids.length);
        expect(drillCards.every((signal) => signal!.cluster === clusterId)).toBe(true);
        // Breadth: a path rotates across companies, not one vendor's story on loop.
        expect(new Set(drillCards.map((signal) => signal!.vendor)).size, `${where} vendors`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('searches customer, vendor and headline, and filters by layer and vertical', () => {
    expect(filterSignals(signals, { clusterId: 'all', verticalId: 'all', query: 'itaú' }).map((signal) => signal.id)).toContain('itau-devin');
    expect(filterSignals(signals, { clusterId: 'all', verticalId: 'all', query: 'pinecone' }).every((signal) => signal.vendor === 'Pinecone')).toBe(true);
    expect(filterSignals(signals, { clusterId: 'agentic_harness', verticalId: 'healthcare' }).every((signal) => signal.cluster === 'agentic_harness' && signal.vertical === 'healthcare')).toBe(true);
    expect(filterSignals(signals, { clusterId: 'all', verticalId: 'all' })).toHaveLength(signals.length);
  });

  it('stays out of the deal room: the room engine never reads signals', () => {
    const engine = readFileSync(join(__dirname, '../../src/lib/deal-room.ts'), 'utf8');
    expect(engine).not.toMatch(/field-signals/);
  });
});
