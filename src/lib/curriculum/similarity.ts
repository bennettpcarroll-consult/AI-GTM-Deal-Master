/**
 * Near-duplicate detection for deal copy. Two lines are near duplicates when their content words
 * (four letters or more, minus filler and the question scaffolding every MEDDPICC probe needs, such as
 * "what happens if you do nothing" or "whose budget") overlap by 60 percent or more. Lines with fewer
 * than three content words must differ word for word. Used by the cross-layer gate in
 * tests/rubric/layer-specificity.test.ts and the authoring check in scripts/check-deals.ts.
 */
const FILLER = new Set(
  ('that this these those what which when where with from your their there here have has had will would could should about into over under after before then than them they were been being does done each every some more most less much many only also very just like well back need want know think make made take going walk tell show give keep come comes still says said year years month months week weeks quarter today' +
    ' happens nothing comparing against else signs sign budget whose final approve approval path process steps case room measure rule criterion breaks tie score alternative list parallel start reviewing long legal cost much number target worth move would'
  ).split(' ')
);

export function contentWords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, ' ')
      .split(/[\s-]+/)
      .filter((word) => word.length > 3 && !FILLER.has(word) && !/^\d+$/.test(word))
  );
}

export function overlap(a: string, b: string): number {
  const x = contentWords(a);
  const y = contentWords(b);
  if (x.size < 3 || y.size < 3) return a.trim().toLowerCase() === b.trim().toLowerCase() ? 1 : 0;
  let both = 0;
  for (const word of x) if (y.has(word)) both += 1;
  return both / (x.size + y.size - both);
}

export const NEAR_DUPLICATE = 0.6;
