/**
 * Live box check for the homepage wave (PRD section 5).
 *
 * The rubric runner is Node-only. This script measures Chrome at 1440 and 390.
 * It is not a CI step. Needs playwright-core and a dev server.
 *
 *   node scripts/homepage-geometry.mjs 3410
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const chromium = (() => {
  try {
    return require('playwright-core').chromium;
  } catch {
    return require('/tmp/shots/node_modules/playwright-core').chromium;
  }
})();

const port = process.argv[2] ?? '3410';
const base = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--disable-dev-shm-usage']
});
const failures = [];
const check = (name, ok, detail) => {
  console.log(`${ok ? 'ok' : 'FAIL'}  ${name}${detail ? `  ${detail}` : ''}`);
  if (!ok) failures.push(`${name} ${detail ?? ''}`);
};

for (const view of [
  { w: 1440, h: 900 },
  { w: 390, h: 844 }
]) {
  const page = await browser.newPage({ viewport: { width: view.w, height: view.h } });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.locator('h1').waitFor();
  const paint = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent?.includes('Own the room') ?? false,
    cta: Boolean(document.querySelector('[data-primary-cta]')),
    quote: Boolean(document.querySelector('blockquote')),
    moves: document.querySelectorAll('[data-outcome] button, [role="group"] button').length
  }));
  check(`${view.w} first paint`, paint.h1 && paint.cta && paint.quote && paint.moves >= 2, JSON.stringify(paint));

  const cta = await page.locator('[data-primary-cta]').boundingBox();
  check(`${view.w} CTA in the first viewport`, Boolean(cta && cta.y + cta.height <= view.h), cta ? `bottom ${Math.round(cta.y + cta.height)}` : 'missing');

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  check(`${view.w} no horizontal overflow`, overflow);

  await page.keyboard.press('1');
  await page.waitForTimeout(200);
  const atRisk = await page.locator('[data-outcome] [data-signal="decision_criteria"]').getAttribute('data-signal-state');
  check(`${view.w} move 1 is at risk`, atRisk === 'at-risk', atRisk ?? 'missing');

  await page.keyboard.press('2');
  await page.waitForTimeout(200);
  const proven = await page.locator('[data-outcome] [data-signal="decision_criteria"]').getAttribute('data-signal-state');
  const veto = await page.locator('text=Veto cleared').count();
  check(`${view.w} move 2 is proven`, proven === 'proven' && veto > 0, `${proven} veto ${veto}`);

  await page.close();
}

await browser.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
