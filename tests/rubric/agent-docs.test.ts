/**
 * Agent docs gate (2026-12-10, handover to Google Antigravity). AGENTS.md is the single source of truth for every
 * coding agent, and HANDOFF.md says where the work stands. If either names a file that is gone, or a new gate or doc
 * is never indexed, the next agent works from a stale map and builds a duplicate. This gate keeps the map true.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

const DOCS = ['AGENTS.md', 'HANDOFF.md', 'GEMINI.md', '.agent/rules/deal-master.md', '.agents/rules/deal-master.md'];
const POINTERS = ['GEMINI.md', '.agent/rules/deal-master.md', '.agents/rules/deal-master.md'];
/** Written by CI or the build, so absent from a clean checkout. */
const GENERATED = ['_bmad-output/', 'ci-logs/', 'out/', 'public/version.json'];

const TOP = new Set(['src', 'tests', 'docs', 'scripts', 'curriculum', 'public', '.github', '.claude', '.agent', '.agents', '_bmad', 'drizzle']);

/** Repo paths a doc names in backticks: they contain a slash or end in a file extension, and hold no placeholder. */
function namedPaths(text: string): string[] {
  const paths = new Set<string>();
  for (const [, raw] of text.matchAll(/`([^`\s]+)`/g)) {
    const token = raw.replace(/[),.:;]+$/, '');
    if (/^(https?:|@\/|\/|<|\.\.\.)/.test(token)) continue; // URLs, import aliases, routes
    if (/[<>*{}…]|\.\.\./.test(token)) continue; // patterns such as curriculum/arcs/<cluster>__<vertical>.json
    if (GENERATED.some((g) => token.startsWith(g))) continue;
    const looksLikeFile = /\.(md|ts|tsx|json|mjs|cjs|js|yml|yaml|css|sh|txt)$/.test(token);
    if (!token.includes('/') && !looksLikeFile) continue;
    // A slash path must start at a top-level folder of the repo, so branch names and ids are not read as paths.
    if (token.includes('/') && !TOP.has(token.split('/')[0])) continue;
    if (!token.includes('/') && looksLikeFile && !existsSync(join(root, token))) {
      // A bare file name (room.json, tokens.ts) is a reference by name; it only has to exist somewhere it is
      // usually written with its folder elsewhere in the doc, so skip it rather than guess its folder.
      continue;
    }
    paths.add(token);
  }
  return [...paths];
}

describe('agent docs: AGENTS.md and HANDOFF.md stay true to the repo', () => {
  it('every agent doc exists', () => {
    for (const doc of DOCS) expect(existsSync(join(root, doc)), doc).toBe(true);
  });

  it('every repo path the agent docs name exists', () => {
    const missing: string[] = [];
    for (const doc of DOCS) {
      for (const path of namedPaths(read(doc))) {
        if (!existsSync(join(root, path.replace(/\/$/, '')))) missing.push(`${doc}: ${path}`);
      }
    }
    expect(missing, 'Update the doc in the same PR that moves or deletes a file').toEqual([]);
  });

  it('every gate in tests/rubric is in the AGENTS.md gate index', () => {
    const agents = read('AGENTS.md');
    const gates = readdirSync(join(root, 'tests/rubric')).filter((f) => f.endsWith('.test.ts'));
    const unlisted = gates.filter((g) => !agents.includes(`| \`tests/rubric/${g}\` |`));
    expect(unlisted, 'Add a row to the gate index in AGENTS.md section 0 for each new gate').toEqual([]);
  });

  it('every doc in docs/ is in the AGENTS.md docs index or named as historical', () => {
    const agents = read('AGENTS.md');
    const docs = readdirSync(join(root, 'docs')).filter((f) => f.endsWith('.md'));
    const unlisted = docs.filter((d) => !agents.includes(`\`docs/${d}\``));
    expect(unlisted, 'Add each new doc to the docs index in AGENTS.md section 0').toEqual([]);
  });

  it('pointer files lead to AGENTS.md and HANDOFF.md and carry no rules of their own', () => {
    for (const file of POINTERS) {
      const text = read(file);
      expect(text, file).toContain('`AGENTS.md`');
      expect(text, file).toContain('`HANDOFF.md`');
      expect(text.length, `${file} must stay a short pointer, not a second rulebook`).toBeLessThan(1200);
    }
  });

  it('the CI workflow still runs the checks AGENTS.md promises', () => {
    const ci = read('.github/workflows/ci.yml');
    for (const step of ['pnpm typecheck', 'pnpm curriculum:validate', 'pnpm test:rubric', 'pnpm build', 'perf-probe.cjs --check']) {
      expect(ci, step).toContain(step);
    }
    expect(ci).toMatch(/^\s{2}verify:/m); // branch protection requires the check named "verify"
  });
});
