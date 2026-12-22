#!/usr/bin/env node
/**
 * Builds the seated figures (living meeting, 2026-12-22) from their transparent 3:4 masters.
 *
 *   node scripts/build-figures.mjs <dir with cast-<n>-<pose>.png>
 *
 * Each person's six poses share one shift, measured on their listening pose, so every head sits at the same point of the
 * frame: a mood change swaps the pose without a jump, and one seat fits anyone. Writes public/figures/cast-<n>/<pose>.webp.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const POSES = ['listening', 'speaking', 'leaning-in', 'guarded', 'checking-out', 'leaving'];
const BUDGET_KB = 70;
const source = process.argv[2];
if (!source) throw new Error('Pass the folder of masters.');
const files = readdirSync(source);
const people = [...new Set(files.map((file) => file.match(/^(cast-\d+)-/)?.[1]).filter(Boolean))];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const person of people) {
  const missing = POSES.filter((pose) => !files.includes(`${person}-${pose}.png`));
  if (missing.length > 0) throw new Error(`${person} is missing ${missing.join(', ')}`);
  let shift = null;
  for (const pose of POSES) {
    const data = `data:image/png;base64,${readFileSync(join(source, `${person}-${pose}.png`)).toString('base64')}`;
    const built = await page.evaluate(
      async ({ data, shift, budget }) => {
        const W = 600;
        const H = 800;
        const image = new Image();
        image.src = data;
        await image.decode();
        const draw = (dx, dy) => {
          const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
          const context = canvas.getContext('2d');
          context.imageSmoothingQuality = 'high';
          context.drawImage(image, dx, dy, W, H);
          const pixels = context.getImageData(0, 0, W, H);
          // A generated cut-out leaves a faint film on the empty ground; it would show as a box over the window.
          for (let i = 3; i < pixels.data.length; i += 4) if (pixels.data[i] < 12) pixels.data[i] = 0;
          context.putImageData(pixels, 0, 0);
          return { canvas, pixels: pixels.data };
        };
        let used = shift;
        if (!used) {
          const { pixels } = draw(0, 0);
          const solid = (x, y) => pixels[(y * W + x) * 4 + 3] > 128;
          const row = (y) => Array.from({ length: W }, (_, x) => x).filter((x) => solid(x, y));
          let top = 0;
          while (row(top).length < 4) top += 1;
          const head = Array.from({ length: Math.round(H * 0.12) }, (_, i) => row(top + i)).flat();
          used = { dx: Math.round(W / 2 - (Math.min(...head) + Math.max(...head)) / 2), dy: Math.round(H * 0.245 - top) };
        }
        const { canvas } = draw(used.dx, used.dy);
        let quality = 0.84;
        let url = canvas.toDataURL('image/webp', quality);
        while ((url.length * 0.75) / 1024 > budget && quality > 0.6) {
          quality -= 0.04;
          url = canvas.toDataURL('image/webp', quality);
        }
        return { url, shift: used };
      },
      { data, shift, budget: BUDGET_KB }
    );
    shift = built.shift;
    const bytes = Buffer.from(built.url.split(',')[1], 'base64');
    if (bytes.length / 1024 > BUDGET_KB) throw new Error(`${person} ${pose} is over ${BUDGET_KB} KB`);
    mkdirSync(join('public/figures', person), { recursive: true });
    writeFileSync(join('public/figures', person, `${pose}.webp`), bytes);
    console.log(`${person} ${pose} ${Math.round(bytes.length / 1024)} KB`);
  }
}
await browser.close();
