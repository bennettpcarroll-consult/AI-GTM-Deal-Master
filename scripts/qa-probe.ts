/**
 * QA probe: plays every path drill by drill and reports lines that recur across a path's drills, the theme both outside
 * reviewers raised on 2026-11-30 (same objection every drill, recycled distractors). The ratchet in
 * tests/rubric/qa-themes.test.ts holds these numbers; when content lowers one, lower the baseline in
 * tests/rubric/qa-ratchet.json in the same PR.
 *
 * Run: pnpm qa:probe [--top 20]
 */
import '../src/lib/curriculum/full';
import { loadCurriculum } from '../src/lib/curriculum/load';
import { allPaths } from '../src/lib/paths';
import { pathRepetition } from '../src/lib/qa';

const curriculum = loadCurriculum();
const top = Number(process.argv[process.argv.indexOf('--top') + 1]) || 15;
const totals = { objections: 0, buyerLines: 0, distractors: 0 };
const lines = { objections: new Map<string, number>(), buyerLines: new Map<string, number>(), distractors: new Map<string, number>() };
for (const path of allPaths(curriculum)) {
  const repetition = pathRepetition(curriculum, path);
  for (const role of ['objections', 'buyerLines', 'distractors'] as const) {
    totals[role] += repetition[role].length;
    for (const line of repetition[role]) lines[role].set(line, (lines[role].get(line) ?? 0) + 1);
  }
}
console.log('Lines repeated across the drills of a path, summed over paths:', totals);
for (const role of ['objections', 'buyerLines', 'distractors'] as const) {
  console.log(`\n${role}: most repeated (paths affected)`);
  [...lines[role].entries()].sort((a, b) => b[1] - a[1]).slice(0, top).forEach(([line, paths]) => console.log(`${String(paths).padStart(4)}  ${line}`));
}
