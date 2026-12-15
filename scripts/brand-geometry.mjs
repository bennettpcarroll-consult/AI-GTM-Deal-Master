/**
 * Live box check for the brand hierarchy (PRD section 6.2).
 *
 * The rubric runner is Node-only, so tests/rubric/design-system.test.ts locks the
 * source rules and this script measures the boxes in Chrome. It is not a CI step.
 *
 *   node scripts/brand-geometry.mjs 3400
 *
 * Needs playwright-core on NODE_PATH and a dev server that already has a path in
 * localStorage (the screenshot harness seeds deal-master:v1).
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const chromium = (() => {
  try {
    return require('playwright-core').chromium;
  } catch {
    // The rubric runner has no browser. The local screenshot harness does.
    return require('/tmp/shots/node_modules/playwright-core').chromium;
  }
})();

const port = process.argv[2] ?? '3400';
const base = `http://127.0.0.1:${port}`;
const state = readFileSync('/tmp/shots/debrief-state.json', 'utf8');
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--disable-dev-shm-usage']
});
const failures = [];

function check(name, ok, detail) {
  console.log(`${ok ? 'ok' : 'FAIL'}  ${name}${detail ? `  ${detail}` : ''}`);
  if (!ok) failures.push(name);
}

for (const view of [
  { w: 1440, h: 900 },
  { w: 390, h: 844 }
]) {
  const context = await browser.newContext({ viewport: { width: view.w, height: view.h }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript((saved) => localStorage.setItem('deal-master:v1', saved), state);
  await page.goto(`${base}/path`, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-progression="active"]').waitFor({ timeout: 20000 });
  const rows = await page.locator('[data-progression]:visible').evaluateAll((nodes) =>
    nodes.map((node) => {
      const title = node.querySelector('a, span');
      const box = (title ?? node).getBoundingClientRect();
      return { state: node.getAttribute('data-progression'), x: Math.round(box.x) };
    })
  );
  const xs = rows.map((row) => row.x);
  const delta = Math.max(...xs) - Math.min(...xs);
  check(`${view.w} path row deltaX`, delta === 0, `delta ${delta}px from ${JSON.stringify(rows)}`);

  await page.goto(`${base}/brief`, { waitUntil: 'domcontentloaded' });
  const forecast = page.getByRole('button', { name: /Deal forecast/ }).filter({ visible: true });
  await forecast.waitFor({ timeout: 20000 });
  const controls = await forecast.evaluate((node) => Math.round(node.getBoundingClientRect().height));
  check(`${view.w} forecast control is 36px`, controls === 36, `${controls}px`);

  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
