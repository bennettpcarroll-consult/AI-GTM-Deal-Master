/**
 * Generated blocks shared by both 10x briefs (docs/qa/10x/). One source each: guardrails.json, the app's real
 * routes (src/app), and the example report that tests/rubric/qa-10x.test.ts parses with the intake schema.
 * Used by scripts/qa-briefs.ts (write) and the test (check).
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Guardrail, Report } from '../src/lib/qa-10x';

/** Framework first: both briefs embed its rendered body. */
export const BRIEFS = ['docs/qa/10x/framework.md', 'docs/qa/10x/grok-brief.md', 'docs/qa/10x/gemini-brief.md'];

export function loadGuardrails(root: string): Guardrail[] {
  return (JSON.parse(fs.readFileSync(path.join(root, 'docs', 'qa', '10x', 'guardrails.json'), 'utf8')) as { guardrails: Guardrail[] }).guardrails;
}

/** Every route with a page, and whether it only forwards somewhere else (a tiny page that calls router.replace). */
export function appRoutes(root: string): { route: string; forwards?: string }[] {
  const routes: { route: string; forwards?: string }[] = [];
  const walk = (dir: string, route: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, `${route}/${entry.name}`);
      else if (entry.name === 'page.tsx') {
        const text = fs.readFileSync(full, 'utf8');
        const to = text.length < 1000 ? text.match(/router\.replace\('([^']+)'\)/)?.[1] : undefined;
        routes.push({ route: route || '/', forwards: to });
      }
    }
  };
  walk(path.join(root, 'src', 'app'), '');
  return routes.sort((a, b) => a.route.localeCompare(b.route));
}

/** The canonical report. The test parses it, so the schema both briefs show can never drift from intake. */
export const EXAMPLE: Report = {
  reviewer: 'A',
  round: 6,
  site: 'https://dealmaster.tech',
  date: '2026-12-10',
  scorecard: [{ surface: '/path', dimension: 'D1', score: 2, why: 'LCP 4.8s on PageSpeed mobile; the whole curriculum ships before the path paints.', benchmark: 'Linear: app shell paints under 1s' }],
  findings: [
    {
      id: 'R6-A-001',
      surface: '/room/1/drill-1',
      state: 'after the first wrong move',
      viewport: '390',
      persona: 'P2',
      dimension: 'D2',
      kind: 'upgrade',
      title: 'The lesson arrives in the same frame as the buyer reply',
      evidence: [{ type: 'screenshot', ref: '390-room-1-drill-1-after-move.png' }],
      current: 'After a wrong move the lesson and the buyer reply land together, so the learner reads the rule before the consequence.',
      proposed: 'Let the reply land and hold for one reflect beat, then the lesson rises. Same words, same motion vocabulary.',
      benchmark: 'Duolingo: the correction banner never hides the sentence being corrected',
      impact: 2,
      effort: 'S',
      scope: 'every path',
      guardrail: 'clear',
      confidence: 'High'
    }
  ],
  not_tested: [{ item: 'Recap and final review', reason: 'Needs a passed pillar; ran out of time' }]
};

function guardrailTable(root: string): string {
  const rows = loadGuardrails(root).map((g) => `| ${g.id} | ${g.decided} | ${g.source} |`);
  return ['| ID | Decided | Source |', '| --- | --- | --- |', ...rows].join('\n');
}

function surfaceList(root: string): string {
  return appRoutes(root)
    .map((r) => `- \`${r.route}\`${r.forwards ? ` (forwards to \`${r.forwards}\`; don't review)` : ''}`)
    .join('\n');
}

/** The framework's rendered body (from its first section on), so each brief is one self-contained paste. */
function frameworkBody(root: string): string {
  const text = renderBlocks(fs.readFileSync(path.join(root, 'docs', 'qa', '10x', 'framework.md'), 'utf8'), root);
  return text.slice(text.indexOf('\n## ') + 1).replace(/<!-- \/?10x:\w+ -->\n?/g, '').trim().replace(/^## /gm, '### ');
}

const BLOCKS: Record<string, (root: string) => string> = {
  framework: frameworkBody,
  guardrails: guardrailTable,
  surfaces: surfaceList,
  schema: () => '```json\n' + JSON.stringify(EXAMPLE, null, 2) + '\n```'
};

/** Replace each <!-- 10x:name --> ... <!-- /10x:name --> block with its generated content. */
export function renderBlocks(markdown: string, root: string): string {
  return markdown.replace(/<!-- 10x:(\w+) -->[\s\S]*?<!-- \/10x:\1 -->/g, (_all, name: string) => {
    const make = BLOCKS[name];
    if (!make) throw new Error(`Unknown 10x block ${name}`);
    return `<!-- 10x:${name} -->\n${make(root)}\n<!-- /10x:${name} -->`;
  });
}
