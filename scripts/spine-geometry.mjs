/**
 * Live box check for the deal spine (platform hierarchy PRD, section 8).
 *
 * The rubric runner is Node-only. This measures Chrome at 1440 and 390.
 * Not a CI step. Needs playwright-core and a dev server that can read
 * /tmp/shots/debrief-state.json.
 *
 *   node scripts/spine-geometry.mjs 3420
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const chromium = (() => {
  try {
    return require('playwright-core').chromium;
  } catch {
    return require('/tmp/shots/node_modules/playwright-core').chromium;
  }
})();

const port = process.argv[2] ?? '3420';
const base = `http://127.0.0.1:${port}`;
const state = readFileSync('/tmp/shots/debrief-state.json', 'utf8');
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--disable-dev-shm-usage']
});
const failures = [];
const check = (name, ok, detail) => {
  console.log(`${ok ? 'ok' : 'FAIL'}  ${name}${detail ? `  ${detail}` : ''}`);
  if (!ok) failures.push(name);
};

for (const view of [
  { w: 1440, h: 900 },
  { w: 390, h: 844 }
]) {
  const page = await browser.newPage({ viewport: { width: view.w, height: view.h } });
  await page.addInitScript((saved) => localStorage.setItem('deal-master:v1', saved), state);
  await page.goto(`${base}/path`, { waitUntil: 'networkidle' });
  await page.locator('[data-deal-card]').waitFor();
  const box = await page.evaluate(() => {
    const card = document.querySelector('[data-deal-card]');
    const action = document.querySelector('[data-deal-action]');
    const cardBox = card.getBoundingClientRect();
    const actionBox = action.getBoundingClientRect();
    return {
      overflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
      actionRight: Math.round(cardBox.right - actionBox.right),
      actionWidth: Math.round(actionBox.width),
      cardWidth: Math.round(cardBox.width),
      actionBelowFold: actionBox.top > cardBox.top + 80
    };
  });
  check(`${view.w} path has no horizontal overflow`, box.overflow);
  check(`${view.w} path action is in the lower part of the card`, box.actionBelowFold);
  if (view.w < 500) check(`${view.w} path action is full width`, box.actionWidth > box.cardWidth * 0.8, `${box.actionWidth}/${box.cardWidth}`);
  else check(`${view.w} path action sits to the right`, box.actionRight < 80, `inset ${box.actionRight}`);

  const ledger = page.locator('[data-deal-bar] button:visible');
  await ledger.click();
  await page.locator('[data-board-strip]').waitFor();
  const rows = await page.locator('[data-board-strip] li, [data-board-strip] [data-signal]').count();
  check(`${view.w} ledger opens`, rows > 0, `${rows} rows`);
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
