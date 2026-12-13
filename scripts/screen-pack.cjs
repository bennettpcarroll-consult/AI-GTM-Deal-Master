/**
 * Screen pack for outside reviewers (docs/qa-method.md, section 6). Shoots every learner surface at phone and
 * desktop so a reviewer without site access cites a real screen by file name, never an imagined page.
 *
 * Usage: node scripts/screen-pack.cjs <base url> <out dir>
 *   e.g. node scripts/screen-pack.cjs https://dealmaster.tech /tmp/pack
 * Names: <width>-<surface>.png, where surface is the route with slashes as dashes (room-1-drill-1-live).
 * Optional: PACK_LAYER="Foundation Models" (the layer picked on /start; first company and industry after it).
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const base = (process.argv[2] ?? 'https://dealmaster.tech').replace(/\/$/, '');
const outDir = process.argv[3] ?? 'screen-pack';
const LAYER = process.env.PACK_LAYER ?? 'Foundation Models';
const SIZES = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 }
];

async function shoot(page, width, name, log) {
  await page.waitForTimeout(700);
  const file = path.join(outDir, `${width}-${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  log.push(`${width}-${name}.png  ${page.url().replace(base, '') || '/'}`);
}

async function visit(page, width, route, name, log) {
  await page.goto(`${base}${route}`);
  await shoot(page, width, name, log);
}

async function onboard(page) {
  await page.goto(`${base}/start/`);
  await page.waitForTimeout(500);
  await page.getByText(LAYER, { exact: true }).first().click();
  await page.waitForTimeout(400);
  for (let step = 0; step < 4; step += 1) {
    const cta = page.getByRole('button', { name: /Start my path/ });
    if ((await cta.count()) && (await cta.isEnabled())) break;
    const choice = page.locator('button.choice:not([disabled])').first();
    if (!(await choice.count())) break;
    await choice.click();
    await page.waitForTimeout(300);
  }
  await page.getByRole('button', { name: /Start my path/ }).click();
  await page.waitForTimeout(600);
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const log = [];
  for (const size of SIZES) {
    const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
    const w = size.width;
    await visit(page, w, '/', 'landing', log);
    await visit(page, w, '/connect/', 'connect', log);
    await visit(page, w, '/start/', 'start-step-1', log);
    await page.getByText(LAYER, { exact: true }).first().click();
    await shoot(page, w, 'start-step-2', log);
    await onboard(page);
    await shoot(page, w, 'path', log);
    for (const [route, name] of [
      ['/brief/', 'brief-account'],
      ['/brief/pitch/', 'brief-pitch'],
      ['/brief/rivals/', 'brief-rivals'],
      ['/skills/', 'skills'],
      ['/settings/', 'settings'],
      ['/signals/', 'signals'],
      ['/briefing/', 'briefing'],
      ['/concept/1/', 'concept-1'],
      ['/room/1/drill-1/', 'room-1-drill-1-brief']
    ]) {
      await visit(page, w, route, name, log);
    }
    const enter = page.getByRole('button', { name: 'Walk in' });
    if (await enter.count()) {
      // The huddle's pick arrives empty (Round 9): choose, then walk in.
      const huddlePick = page.locator('[data-huddle] [role="radio"]').first();
      if (await huddlePick.count()) await huddlePick.click();
      await enter.click();
      await page.waitForTimeout(3500);
      await shoot(page, w, 'room-1-drill-1-live', log);
      const pick = page.locator('button.choice:not([disabled])').last();
      if (await pick.count()) {
        await pick.click();
        await page.waitForTimeout(3500);
        await shoot(page, w, 'room-1-drill-1-after-move', log);
      }
      // Play on (any move) to the end of the meeting, for the debrief. Recap and review need a passed pillar: live play only.
      for (let turn = 0; turn < 30; turn += 1) {
        const debrief = page.getByRole('button', { name: /debrief/i });
        if (await debrief.count()) {
          await debrief.first().click();
          break;
        }
        const next = page.getByRole('button', { name: /^Continue/ });
        const skip = page.locator('[data-skip]');
        const choice = page.locator('button.choice:not([disabled])').first();
        if (await next.count()) await next.first().click();
        else if (await skip.count()) await skip.first().click();
        else if (await choice.count()) await choice.click();
        else break;
        await page.waitForTimeout(2500);
      }
      await shoot(page, w, 'room-1-drill-1-debrief', log);
    }
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'INDEX.txt'), `Screen pack from ${base}, ${new Date().toISOString().slice(0, 10)}. Layer: ${LAYER}.\n${log.join('\n')}\n`);
  console.log(log.join('\n'));
}

main().catch((error) => { console.error(error); process.exit(1); });
