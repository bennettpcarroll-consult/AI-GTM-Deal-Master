import { describe, expect, it } from 'vitest';
import { ACUMEN_DOMAINS, acumenToQuestion, loadAcumen, pickAcumenCards } from '@/lib/acumen';
import { CLUSTER_IDS, VERTICAL_IDS } from '@/lib/curriculum/schema';

function words(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

describe('commercial acumen daily reps', () => {
  const pack = loadAcumen();

  it('covers all four enterprise acumen domains with at least 6 cards each', () => {
    expect(pack.cards.length).toBeGreaterThanOrEqual(24);
    for (const domain of ACUMEN_DOMAINS) {
      const count = pack.cards.filter((card) => card.domain === domain).length;
      expect(count, `domain ${domain}`).toBeGreaterThanOrEqual(6);
    }
  });

  it('has unique ids and prompts', () => {
    const ids = new Set(pack.cards.map((card) => card.id));
    const prompts = new Set(pack.cards.map((card) => card.prompt.trim().toLowerCase()));
    expect(ids.size).toBe(pack.cards.length);
    expect(prompts.size).toBe(pack.cards.length);
  });

  it('keeps prompts and options crisp (at most 35 words) with no length tell (within 2x)', () => {
    for (const card of pack.cards) {
      expect(words(card.prompt), `${card.id} prompt`).toBeLessThanOrEqual(35);
      const lengths = card.options.map((option) => words(option));
      for (const length of lengths) {
        expect(length, `${card.id} option`).toBeLessThanOrEqual(35);
      }
      const min = Math.min(...lengths);
      const max = Math.max(...lengths);
      expect(max / Math.max(1, min), `${card.id} option length ratio`).toBeLessThanOrEqual(2.2);
    }
  });

  it('picks path-weighted, non-repeating sets and shuffles option order deterministically', () => {
    for (const clusterId of CLUSTER_IDS) {
      for (const verticalId of VERTICAL_IDS) {
        const picked = pickAcumenCards(pack, { clusterId, verticalId }, '2026-12-10-0', 2);
        expect(picked).toHaveLength(2);
        expect(picked[0]!.id).not.toBe(picked[1]!.id);
        expect(picked[0]!.domain).not.toBe(picked[1]!.domain);
      }
    }
    const slots = new Set(pack.cards.map((card) => acumenToQuestion(card, '2026-12-10-0').answer));
    expect(slots.size).toBe(3);
  });
});
