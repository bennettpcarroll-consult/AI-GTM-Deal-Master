/**
 * Writes the shared, generated parts of the 10x briefs from one source each, so both reviewers read the same
 * guardrails, surfaces and vocabulary word for word. Run after editing guardrails.json: pnpm qa:briefs.
 * tests/rubric/qa-10x.test.ts fails when a brief's block is out of date.
 */
import fs from 'node:fs';
import path from 'node:path';
import { renderBlocks, BRIEFS } from './qa-10x-briefs';

const ROOT = path.join(__dirname, '..');
for (const file of BRIEFS) {
  const full = path.join(ROOT, file);
  fs.writeFileSync(full, renderBlocks(fs.readFileSync(full, 'utf8'), ROOT));
  console.log(`updated ${file}`);
}
