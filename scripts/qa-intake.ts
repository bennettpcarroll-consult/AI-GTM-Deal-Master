/**
 * 10x audit intake (docs/qa-method.md, section 6).
 *
 *   pnpm qa:intake --round 6 --pack <screen pack dir> <reviewer A report.md> <reviewer B report.md>
 *       Validates each report's json block, voids rows without real evidence, flags guardrail hits, clusters
 *       duplicates across reviewers and writes the ledger draft to docs/qa/<date>-round-<n>-10x.md.
 *   pnpm qa:intake --score docs/qa/<ledger>.md
 *       After Claude fills every verdict: adopt rate and void rate per reviewer, appended to docs/qa/10x/scoreboard.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { checkReport, extractJson, renderLedger, reportSchema, scoreLedger } from '../src/lib/qa-10x';
import { appRoutes, loadGuardrails } from './qa-10x-briefs';

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const flag = (name: string) => {
  const at = args.indexOf(name);
  return at >= 0 ? args.splice(at, 2)[1] : undefined;
};

function main() {
  const scoreFile = flag('--score');
  if (scoreFile) {
    const markdown = fs.readFileSync(scoreFile, 'utf8');
    const [, round, date] = markdown.match(/round (\d+) \((\d{4}-\d{2}-\d{2})\)/) ?? [];
    const score = scoreLedger(markdown, Number(round), date);
    const board = path.join(ROOT, 'docs', 'qa', '10x', 'scoreboard.json');
    const data = JSON.parse(fs.readFileSync(board, 'utf8')) as { runs: unknown[] };
    data.runs = [...data.runs.filter((r) => (r as { round: number }).round !== score.round), score];
    fs.writeFileSync(board, JSON.stringify(data, null, 2) + '\n');
    console.log(JSON.stringify(score, null, 2));
    return;
  }
  const round = Number(flag('--round') ?? 0);
  const packDir = flag('--pack');
  if (!round || args.length === 0) throw new Error('Usage: pnpm qa:intake --round 6 [--pack dir] a.md b.md');
  const pack = new Set(packDir ? fs.readdirSync(packDir) : []);
  const guardrails = loadGuardrails(ROOT);
  const routes = appRoutes(ROOT).filter((r) => !r.forwards).map((r) => r.route);
  const reports = args.map((file) => reportSchema.parse(extractJson(fs.readFileSync(file, 'utf8'))));
  const checked = reports.map((report) => checkReport(report, { routes, pack, guardrails }));
  const date = new Date().toISOString().slice(0, 10);
  const ledger = renderLedger({ round, date, reports, rows: checked.flatMap((c) => c.rows), invalid: checked.flatMap((c) => c.invalid), guardrails });
  const out = path.join(ROOT, 'docs', 'qa', `${date}-round-${round}-10x.md`);
  fs.writeFileSync(out, ledger);
  console.log(`Ledger draft: ${path.relative(ROOT, out)}`);
}

main();
