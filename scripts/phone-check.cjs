/**
 * Phone-size check (QA round 5, LU-15): plays drill 1 of one path per layer at 375x667 and fails if any move option
 * sits under the sticky header or below the screen once the room has scrolled to it. Runs against a live URL, after
 * each deploy (live-check workflow). Usage: node scripts/phone-check.cjs https://dealmaster.tech
 * Add `fold` (UX teardown R1, UX-10) to also fail when any option sits below the screen before scrolling:
 * node scripts/phone-check.cjs http://localhost:4173 390 844 fold
 */
const { chromium } = require('playwright');

const base = (process.argv[2] ?? 'https://dealmaster.tech').replace(/\/$/, '');
const width = Number(process.argv[3] ?? 375);
const height = Number(process.argv[4] ?? 667);
const fold = process.argv[5] === 'fold';
const LAYERS = ['Agentic Harness', 'Compute & Cloud Infra', 'Data & Context', 'Foundation Models', 'Vertical Agents'];

/** The screen's one action is in view before any scroll (P1-7): docked above the tab bar, or at the foot of the huddle. */
async function inFirstView(page, action, where, problems) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  const box = await action.first().boundingBox();
  const bar = await page.locator('nav[aria-label="Main"]:visible').last().boundingBox().catch(() => null);
  const floor = bar && bar.y > height / 2 ? bar.y : height;
  if (!box || box.y < 0 || box.y + box.height > floor + 1) problems.push(`${where}: the main button is not in the first view (${box ? Math.round(box.y + box.height) : 'missing'} of ${Math.round(floor)}px)`);
}

/** The room holds the next options until the reveal finishes. Wait for that, or for a miss sheet. */
async function settle(page) {
  // A turn now plays at reading pace (Round 11), so the check skips ahead: Skip lands on the same settled layout.
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    const state = await page.evaluate(() => {
      const value = document.querySelector('[data-reveal]')?.getAttribute('data-reveal');
      // The Continue button carries an Enter keycap, so its text starts with Continue rather than equalling it.
      const sheet = [...document.querySelectorAll('[data-dock] button')].some((button) => /^Continue/.test(button.textContent.trim()));
      if (value === 'ready' || (value === 'sheet' && sheet)) return 'settled';
      // Hold the line waits on the learner's own choice: hold.
      if (document.querySelector('[data-reaction-card] [data-choice-card]')) return 'hold';
      return document.querySelector('[data-skip]') ? 'skip' : 'wait';
    });
    if (state === 'settled') return;
    if (state === 'skip') await page.locator('[data-skip]').first().click({ timeout: 1000 }).catch(() => {});
    if (state === 'hold') await page.locator('[data-reaction-card] [data-choice-card]').first().click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  const dock = await page.evaluate(() => [document.querySelector('[data-reveal]')?.getAttribute('data-reveal'), (document.querySelector('[data-dock]')?.textContent ?? '').slice(0, 160)].join(' | '));
  throw new Error(`The room did not settle within 30s: ${dock}`);
}

(async () => {
  const browser = await chromium.launch();
  const problems = [];
  let checked = 0;
  for (const layer of LAYERS) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`${base}/start/`);
    await page.waitForTimeout(600);
    await page.getByText(layer, { exact: true }).first().click();
    await page.waitForTimeout(400);
    // The first company, then the first industry it plays: any path will do, the room layout is shared.
    for (let step = 0; step < 4; step += 1) {
      const start = page.getByRole('button', { name: /Start my path/ });
      if ((await start.count()) && (await start.isEnabled())) break;
      // The first enabled button with a label: skips the icon-only back button and the disabled start button.
      const choice = page.locator('button:not([disabled])').filter({ hasText: /\w/ }).filter({ hasNotText: /Start my path/ });
      await choice.first().click();
      await page.waitForTimeout(300);
    }
    await page.getByRole('button', { name: /Start my path/ }).click();
    await page.waitForTimeout(800);
    await inFirstView(page, page.locator('[data-deal-action]'), `${layer}, Deal page`, problems);
    await page.goto(`${base}/room/1/drill-1/`);
    await page.locator('[data-huddle]').waitFor();
    await inFirstView(page, page.getByRole('button', { name: 'Walk in' }), `${layer}, huddle`, problems);
    // The huddle's pick arrives empty (Round 9): choose, then walk in.
    await page.locator('[data-huddle] [role="radio"]').first().click();
    await page.getByRole('button', { name: 'Walk in' }).click();
    for (let move = 0; move < 14; move += 1) {
      await settle(page);
      const sheet = page.locator('[data-dock] button', { hasText: /^Continue/ });
      if (await sheet.count()) {
        await sheet.click();
        continue;
      }
      // The moves only: a hint strip's close button shares the group but is not an option.
      // Catch the line is played in the buyer's own line: tap a sentence, then the moves rise.
      const sentence = page.locator('[data-catch-sentence]');
      if (await sentence.count()) {
        await sentence.first().click();
        await page.waitForTimeout(300);
        continue;
      }
      const choices = page.locator('[data-dock] [data-choice-card]');
      const count = await choices.count();
      if (count === 0) break;
      const header = await page.locator('.sticky').first().boundingBox();
      if (fold) {
        const bottom = await choices.last().evaluate((el) => el.getBoundingClientRect().bottom);
        if (bottom > height + 1) problems.push(`${layer}, move ${move + 1}: last option ends at ${Math.round(bottom)}px, below the fold`);
      }
      for (let index = 0; index < count; index += 1) {
        const option = choices.nth(index);
        await option.scrollIntoViewIfNeeded();
        const box = await option.boundingBox();
        if (!box) continue;
        checked += 1;
        const under = header && box.y < header.y + header.height - 1;
        const below = box.y + box.height > height + 1;
        if (under || below) problems.push(`${layer}, move ${move + 1}, option ${index + 1}: ${under ? 'under the header' : 'below the screen'}`);
      }
      await choices.first().click();
    }
    await page.close();
  }
  await browser.close();
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  if (checked < LAYERS.length * 9) {
    console.error(`Phone check reached only ${checked} options; the flow may have changed.`);
    process.exit(1);
  }
  console.log(`Phone check passed: ${checked} options across ${LAYERS.length} layers at ${width}x${height}.`);
})();
