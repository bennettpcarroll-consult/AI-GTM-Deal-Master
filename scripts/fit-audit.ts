/**
 * Product-fit audit: every company x industry cell graded against what the company really sells.
 * pnpm fit:audit            summary + every cell that is not a clean fit
 * pnpm fit:audit --all      every cell
 * pnpm fit:audit --md FILE  write the full matrix as Markdown (for the outside QA desk audit)
 */
import { writeFileSync } from 'node:fs';
import '../src/lib/curriculum/full';
import { loadCurriculum } from '../src/lib/curriculum/load';
import { loadCompetition } from '../src/lib/competition';
import { loadFieldSignals } from '../src/lib/field-signals';
import { fitMatrix, fitSummary, hiddenCells } from '../src/lib/plays';

const curriculum = loadCurriculum();
const competition = loadCompetition();
const signals = loadFieldSignals().signals;
const cells = fitMatrix(curriculum, competition, signals);
const summary = fitSummary(curriculum, competition, signals);
const args = process.argv.slice(2);

console.log(`Playable cells ${summary.cells} (hidden ${summary.hidden})`);
console.log(`fit ${summary.fit} · stretch ${summary.stretch} · mismatch ${summary.mismatch}`);
console.log(`unbacked ${summary.unbacked} · adjacent (vendor-only proof) ${summary.adjacent} · unproven ${summary.unproven} · scenarios with no case-study anchor ${summary.unanchored} · orphan scenarios ${summary.orphans.length}`);
if (summary.orphans.length) console.log(`orphans: ${summary.orphans.join(', ')}`);
console.log('');
for (const cell of cells) {
  if (!args.includes('--all') && cell.grade === 'fit' && cell.proof !== 'unproven') continue;
  console.log(`${cell.grade.padEnd(8)} ${cell.proof.padEnd(9)} ${cell.clusterId} x ${cell.verticalId} as ${cell.seatId}${cell.reasons.length ? `: ${cell.reasons.join('; ')}` : ''}`);
}

const md = args.indexOf('--md');
if (md >= 0 && args[md + 1]) {
  const rows = cells.map((cell) => `| ${cell.clusterId} | ${cell.seatName} | ${cell.verticalId} | ${cell.scenarioId} | ${cell.grade} | ${cell.proof} | ${cell.ownProof.join(', ')} | ${cell.reasons.join('; ')} |`);
  const hidden = hiddenCells(competition).map((cell) => `| ${cell.clusterId} | ${cell.seatId} | ${cell.verticalId} |`);
  writeFileSync(
    args[md + 1]!,
    [
      '# Product-fit matrix',
      '',
      `fit ${summary.fit} · stretch ${summary.stretch} · mismatch ${summary.mismatch} · unproven ${summary.unproven} · hidden ${summary.hidden}`,
      '',
      '| Layer | Company | Industry | Scenario | Grade | Proof | Own cited wins in this industry | Why |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      ...rows,
      '',
      '## Hidden (company does not sell into the industry)',
      '',
      '| Layer | Company | Industry |',
      '| --- | --- | --- |',
      ...hidden,
      ''
    ].join('\n')
  );
}
