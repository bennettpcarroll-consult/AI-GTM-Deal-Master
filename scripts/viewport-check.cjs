/**
 * Viewport check, the sibling of phone-check.cjs (T23 letterbox).
 * Plays /start and one drill per layer at the seven widths in docs/design-system.md.
 *
 * Hard failures:
 *  1. Horizontal overflow.
 *  2. T23, only once a screen has adopted a layout (data-layout is board, stage or split).
 *     A column layout is the 560 rollout measure and is exempt. See docs/qa-method.md.
 *  3. Ellipsis that actually clips, on an adopted layout, outside [data-allow-truncate].
 *  4. An option that cannot sit clear of the sticky header once scrolled into view.
 *  5. Sticky header plus footer taller than 25% of the viewport.
 *  6. A .t-stage pull-quote smaller than the stage role at that width.
 *
 * Logged, not failing: whether the three options were already inside the viewport at ready
 * (the "zero scroll" target). The page is not locked to a height; 200% zoom and long lines reflow.
 *
 * Logo tile colour is logged and not failed here. That fix ships on its own from main.
 *
 * Usage: node scripts/viewport-check.cjs https://dealmaster.tech
 * Optional: CHECK_WIDTHS=373,1440 CHECK_LAYERS="Foundation Models"
 */
const { chromium } = require('playwright');

const base = (process.argv[2] ?? 'https://dealmaster.tech').replace(/\/$/, '');
const WIDTHS = (process.env.CHECK_WIDTHS ?? '373,390,768,1024,1280,1440,1920')
  .split(',')
  .map((value) => Number(value.trim()))
  .filter((value) => value > 0);
const HEIGHTS = { 373: 667, 390: 844, 768: 1024, 1024: 768, 1280: 720, 1440: 900, 1920: 1080 };
const LAYERS = (process.env.CHECK_LAYERS ?? 'Agentic Harness,Compute & Cloud Infra,Data & Context,Foundation Models,Vertical Agents')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

/** Stage type at this width: 19px at 375, 26px at 1440, clamped. */
function stagePx(width) {
  const min = 19;
  const max = 26;
  const clamped = Math.min(1440, Math.max(375, width));
  return min + ((max - min) * (clamped - 375)) / (1440 - 375);
}

async function settle(page) {
  // A turn now plays at reading pace (Round 11), so the check skips ahead: Skip lands on the same settled layout.
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    const state = await page.evaluate(() => {
      const value = document.querySelector('[data-reveal]')?.getAttribute('data-reveal');
      // The Continue button carries an Enter keycap, so its text starts with Continue rather than equalling it.
      const sheet = [...document.querySelectorAll('button')].some((button) => /^Continue/.test(button.textContent.trim()));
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

async function readLayout(page) {
  return page.evaluate(() => {
    const frame = document.querySelector('[data-frame]');
    const layout = frame?.getAttribute('data-layout') ?? 'column';
    const style = frame ? getComputedStyle(frame) : null;
    const pad = style ? parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) : 0;
    const content = frame ? frame.clientWidth - pad : 0;
    const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    // The width the frame can fill: the body keeps a stable scrollbar gutter (globals.css), so at 1440 it is 1425, not 1440.
    const available = frame?.parentElement ? frame.parentElement.clientWidth : window.innerWidth;
    const header = document.querySelector('[data-room-header], header');
    const footer = document.querySelector('[data-room-footer]');
    const sticky = (header?.getBoundingClientRect().height ?? 0) + (footer?.getBoundingClientRect().height ?? 0);
    const stage = document.querySelector('.t-stage');
    const stageSize = stage ? parseFloat(getComputedStyle(stage).fontSize) : null;
    const clipped = [];
    if (layout !== 'column') {
      for (const node of document.querySelectorAll('body *')) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.closest('[data-allow-truncate]')) continue;
        const css = getComputedStyle(node);
        if (css.textOverflow !== 'ellipsis') continue;
        if (node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1) {
          clipped.push((node.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80));
        }
      }
    }
    return { layout, content, available, overflow, sticky, stageSize, clipped: clipped.slice(0, 8) };
  });
}

(async () => {
  const browser = await chromium.launch();
  const problems = [];
  const log = [];
  let checked = 0;
  for (const width of WIDTHS) {
    const height = HEIGHTS[width] ?? 900;
    for (const layer of LAYERS) {
      const page = await browser.newPage({ viewport: { width, height } });
      const where = `${width}x${height} ${layer}`;
      try {
        await page.goto(`${base}/start/`);
        await page.waitForTimeout(500);
        const start = await readLayout(page);
        if (start.overflow > 1) problems.push(`${where} /start overflows by ${start.overflow}px`);
        if (start.clipped.length) problems.push(`${where} /start clips: ${start.clipped.join(' | ')}`);
        noteFrame(problems, log, where, '/start', width, start);
        await page.getByText(layer, { exact: true }).first().click();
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
        const pathView = await readLayout(page);
        if (pathView.overflow > 1) problems.push(`${where} /path overflows by ${pathView.overflow}px`);
        if (pathView.clipped.length) problems.push(`${where} /path clips: ${pathView.clipped.join(' | ')}`);
        noteFrame(problems, log, where, '/path', width, pathView);
        await page.goto(`${base}/room/1/drill-1/`);
        await page.waitForTimeout(400);
        const briefView = await readLayout(page);
        if (briefView.overflow > 1) problems.push(`${where} brief overflows by ${briefView.overflow}px`);
        if (briefView.clipped.length) problems.push(`${where} brief clips: ${briefView.clipped.join(' | ')}`);
        noteFrame(problems, log, where, 'brief', width, briefView);
        // The huddle's pick arrives empty (Round 9): choose, then walk in.
        const pick = page.locator('[data-huddle] [role="radio"]').first();
        if (await pick.count()) await pick.click();
        await page.getByRole('button', { name: 'Walk in' }).click();
        let sawReady = false;
        let oneLine = 0;
        let optionsSeen = 0;
        for (let move = 0; move < 14; move += 1) {
          await settle(page);
          const sheet = page.getByRole('button', { name: /^Continue/ });
          if (await sheet.count()) {
            await sheet.click();
            continue;
          }
          const sentence = page.locator('[data-catch-sentence]');
          if (await sentence.count()) {
            await sentence.first().click();
            await page.waitForTimeout(300);
            continue;
          }
          const choices = page.locator('[aria-label="Your move"] button.choice:not([disabled])');
          const count = await choices.count();
          if (count === 0) break;
          const reveal = await page.locator('[data-reveal]').getAttribute('data-reveal');
          if (reveal === 'ready') {
            sawReady = true;
            const room = await readLayout(page);
            if (room.overflow > 1) problems.push(`${where} room overflows by ${room.overflow}px`);
            if (room.clipped.length) problems.push(`${where} room clips: ${room.clipped.join(' | ')}`);
            if (room.sticky > height * 0.25) problems.push(`${where} sticky bands are ${Math.round(room.sticky)}px, over 25% of ${height}`);
            if (room.stageSize !== null && room.stageSize + 0.6 < stagePx(width)) {
              problems.push(`${where} pull-quote is ${room.stageSize.toFixed(1)}px, under t-stage ${stagePx(width).toFixed(1)}px`);
            }
            noteFrame(problems, log, where, 'room', width, room);
            const boxes = [];
            for (let index = 0; index < count; index += 1) boxes.push(await choices.nth(index).boundingBox());
            const header = await page.locator('[data-room-header]').boundingBox();
            const inView = boxes.every((box) => box && box.y >= (header ? header.y + header.height - 1 : 0) && box.y + box.height <= height + 1);
            log.push(`${where} ready options in view without scroll: ${inView ? 'yes' : 'no'}`);
            for (let index = 0; index < count; index += 1) {
              const option = choices.nth(index);
              const before = await option.boundingBox();
              if (before && before.height > 0 && before.width > 0) {
                const text = await option.innerText();
                const lines = text.split('\n').filter(Boolean).length;
                if (lines <= 2 && before.height < 96) oneLine += 1;
              }
              await option.scrollIntoViewIfNeeded();
              const box = await option.boundingBox();
              if (!box) continue;
              checked += 1;
              optionsSeen += 1;
              const under = header && box.y < header.y + header.height - 1;
              if (under) problems.push(`${where} move ${move + 1} option ${index + 1} sits under the header`);
            }
          }
          await choices.first().click();
        }
        if (!sawReady) problems.push(`${where} never reached ready`);
        if (optionsSeen > 0) log.push(`${where} options on one line (estimate): ${oneLine}/${optionsSeen}`);
      } catch (error) {
        problems.push(`${where} ${error instanceof Error ? error.message : String(error)}`);
      }
      await page.close();
    }
  }
  await browser.close();
  console.log(log.join('\n'));
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  const floor = LAYERS.length * WIDTHS.length * 3;
  if (checked < floor) {
    console.error(`Viewport check reached only ${checked} options; expected at least ${floor}.`);
    process.exit(1);
  }
  console.log(`Viewport check passed: ${checked} options across ${LAYERS.length} layers at ${WIDTHS.join(', ')}.`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

function noteFrame(problems, log, where, screen, width, reading) {
  log.push(`${where} ${screen} layout=${reading.layout} content=${Math.round(reading.content)}px`);
  if (reading.layout === 'column') return;
  if (width === 1024 || width === 1280) {
    if (reading.content < width * 0.7) problems.push(`${where} ${screen} T23 letterbox: content ${Math.round(reading.content)}px is under 70% of ${width}`);
  }
  if (width === 1440 || width === 1920) {
    // The 1440 frame (or all the width there is, less the scrollbar gutter) minus the 64px gutters on each side.
    const frame = Math.min(1440, reading.available) - 128;
    if (reading.content < frame - 2) problems.push(`${where} ${screen} T23 letterbox: content ${Math.round(reading.content)}px is under the ${frame} frame`);
  }
}
