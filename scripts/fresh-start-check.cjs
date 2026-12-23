/**
 * Fresh-start check (Benney, 2026-12-06): "Clear all data" must leave a brand-new learner, and a new learner always
 * goes from the home page into setup. Runs against a live URL after each deploy (live-check workflow), because a unit
 * test passing is not the same as the live site behaving. Usage: node scripts/fresh-start-check.cjs https://dealmaster.tech
 */
const { chromium } = require('playwright');

const base = (process.argv[2] ?? 'https://dealmaster.tech').replace(/\/$/, '');
const KEY = 'deal-master:v1';
const problems = [];
const expect = (ok, message) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${message}`);
  if (!ok) problems.push(message);
};
const path = (page) => new URL(page.url()).pathname.replace(/\/$/, '') || '/';
const saved = (page) => page.evaluate((key) => localStorage.getItem(key), KEY);
const storageSize = (page) => page.evaluate(() => localStorage.length + sessionStorage.length);
// The front door's way in, in its header (src/app/page.tsx PrimaryCta).
const wayIn = (page) => page.locator('header').getByRole('link', { name: 'Enter the room', exact: true });

async function settle(page, wanted) {
  await page.waitForURL((url) => (url.pathname.replace(/\/$/, '') || '/') === wanted, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(800);
}

/** Goes through setup the way a learner does: the Agentic Harness category, MuleSoft, then Software & Tech. */
async function setUpMuleSoft(page) {
  await page.goto(`${base}/start/`);
  await page.getByRole('button', { name: /Agentic Harness/ }).first().click();
  await page.getByRole('button', { name: /MuleSoft/ }).first().click();
  await page.getByRole('button', { name: /Software & Tech/ }).first().click();
  await page.getByRole('button', { name: /Start my path/ }).click();
  await settle(page, '/path');
}

async function clearFromSettings(page) {
  await page.getByRole('link', { name: 'Settings' }).first().click();
  await settle(page, '/settings');
  const resetSummary = page.locator('[data-settings-reset] summary');
  if (await resetSummary.count()) await resetSummary.click();
  await page.getByRole('button', { name: 'Clear all data' }).click();
  await page.getByRole('button', { name: 'Confirm clear' }).click();
  await settle(page, '/');
}

(async () => {
  const browser = await chromium.launch();
  const version = await (await fetch(`${base}/version.json?t=${Date.now()}`)).json().catch(() => ({}));
  console.log(`${base} build ${version.id ?? 'unknown'}`);

  // 1. A brand-new visitor: the home button opens setup and saves nothing.
  {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    await page.goto(`${base}/`);
    await wayIn(page).click();
    await settle(page, '/start');
    expect(path(page) === '/start', `new visitor: home button opens setup (got ${path(page)})`);
    expect((await saved(page)) === null, 'new visitor: no path saved before setup');
    await page.close();
  }

  // 2. A new visitor who plays the front door's meeting to a win, then takes its action, also goes to setup.
  {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    await page.goto(`${base}/`);
    const hero = page.locator('[data-hero-room]');
    const move = (name) => hero.getByRole('button', { name }).click();
    await move('Hear Malcolm, CISO');
    await move('Start with Malcolm');
    await move('Sit down with Malcolm');
    await move('What must it prove');
    await move('Bring it back to the room');
    await move('One port live in 30 days');
    await move('See how you did');
    expect(await hero.getByText('You owned the room.').isVisible(), 'front door: three strong moves own the room');
    await hero.getByRole('link', { name: 'Enter the room', exact: true }).click();
    await settle(page, '/start');
    expect(path(page) === '/start', `front door: a won meeting, then "Enter the room", opens setup (got ${path(page)})`);
    expect((await saved(page)) === null, 'front door: no path saved before setup');
    await page.close();
  }

  // 3. A learner with a path clears everything in Settings, lands home and starts setup again.
  {
    const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    const page = await context.newPage();
    await setUpMuleSoft(page);
    expect(path(page) === '/path' && (await saved(page)) !== null, 'learner: setup creates the MuleSoft path');
    // A second tab left open on the path must not bring the path back.
    const other = await context.newPage();
    await other.goto(`${base}/path/`);
    await other.waitForTimeout(800);
    await clearFromSettings(page);
    expect(path(page) === '/', `clear: lands on the home page (got ${path(page)})`);
    expect((await storageSize(page)) === 0, 'clear: every saved key is gone');
    await other.bringToFront();
    await other.waitForTimeout(800);
    expect((await saved(other)) === null, 'clear: a second open tab does not restore the path');
    await page.bringToFront();
    await wayIn(page).click();
    await settle(page, '/start');
    expect(path(page) === '/start', `after clear: home button opens setup (got ${path(page)})`);
    expect((await saved(page)) === null, 'after clear: no path saved before setup');
    await page.goto(`${base}/path/`);
    await page.waitForTimeout(800);
    expect(!(await page.getByText('MuleSoft Agent Fabric').count()), 'after clear: /path shows no MuleSoft path');
    await context.close();
  }

  await browser.close();
  if (problems.length) {
    console.error(`\n${problems.length} fresh-start problem(s)`);
    process.exit(1);
  }
  console.log('\nfresh start ok');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
