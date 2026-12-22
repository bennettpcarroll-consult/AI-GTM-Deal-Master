import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { contentWords, NEAR_DUPLICATE, overlap } from '../../src/lib/curriculum/similarity';

/**
 * Each layer of the AI stack sells into a different buyer with a different crux. These gates keep it
 * that way: no deal line may be copied or lightly reworded into another layer, the generic risk themes
 * (retention, keys, audit logs, sub-processors, training) may surface only where they are the real crux,
 * and a path never says the same line twice across its pillars.
 */
const curriculum = loadCurriculum();
const NAME_KEYS = new Set(['speaker', 'role', 'kpis', 'by', 'to', 'kind', 'id', 'cluster_id', 'vertical_id']);

function strings(value: unknown, out: string[] = [], key = ''): string[] {
  if (NAME_KEYS.has(key)) return out;
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => strings(item, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) strings(v, out, k);
  return out;
}

// Every account: the 30 layer x industry deals and each play scenario (product fit, 2026-11-30).
const paths = Object.values(curriculum.scenarios).map((scenario) => {
  const lines = strings({ situation: scenario.situation, deal: scenario.deal });
  return { clusterId: scenario.cluster_id, verticalId: scenario.vertical_id, lines, words: lines.map(contentWords) };
});

export const THEMES: Record<string, RegExp> = {
  'zero retention': /zero (data )?retention|\bzdr\b/i,
  'encryption keys': /\bkeys\b|bring-your-own|byok/i,
  'audit logs': /audit logs?/i,
  'sub-processors': /sub-processor/i,
  'no training on our data': /train(s|ing)? on (our|it)|no-training|never trains|used for training/i
};

/** Cheap pre-filter: two lines can only reach the threshold if they share at least two content words. */
function quick(x: Set<string>, y: Set<string>): boolean {
  let both = 0;
  for (const word of x) if (y.has(word) && ++both >= 2) return true;
  return false;
}

describe('layer specificity', () => {
  it('has a deal for every account, each with its own situation', () => {
    expect(paths.length).toBeGreaterThanOrEqual(30);
    expect(new Set(paths.map((p) => p.lines[0])).size).toBe(paths.length);
  });

  it('never copies or lightly rewords a deal line into another layer', () => {
    const clashes: string[] = [];
    for (let i = 0; i < paths.length; i += 1) {
      for (let j = i + 1; j < paths.length; j += 1) {
        const a = paths[i]!;
        const b = paths[j]!;
        if (a.clusterId === b.clusterId) continue;
        a.lines.forEach((x, xi) => {
          b.lines.forEach((y, yi) => {
            if (!quick(a.words[xi]!, b.words[yi]!) && x !== y) return;
            if (overlap(x, y) >= NEAR_DUPLICATE) clashes.push(`${a.clusterId}__${a.verticalId} "${x}" ~ ${b.clusterId}__${b.verticalId} "${y}"`);
          });
        });
      }
    }
    expect(clashes).toEqual([]);
  });

  it('keeps generic risk themes to the paths where they are the crux', () => {
    for (const [theme, re] of Object.entries(THEMES)) {
      const hits = paths.filter((p) => p.lines.some((line) => re.test(line)));
      const where = hits.map((p) => `${p.clusterId}__${p.verticalId}`).join(', ');
      // A theme belongs to the one layer whose buyer actually asks about it, never to the whole stack.
      expect(new Set(hits.map((p) => p.clusterId)).size, `${theme} spans layers: ${where}`).toBeLessThanOrEqual(1);
      for (const verticalId of VERTICAL_IDS) {
        const layers = hits.filter((p) => p.verticalId === verticalId);
        expect(layers.length, `${theme} in ${verticalId}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('never repeats a deal line within a path', () => {
    for (const p of paths) {
      const seen = new Set<string>();
      for (const line of p.lines) {
        if (line.split(' ').length < 4) continue;
        expect(seen.has(line), `${p.clusterId}__${p.verticalId} repeats "${line}"`).toBe(false);
        seen.add(line);
      }
    }
  });
});
