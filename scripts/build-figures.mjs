#!/usr/bin/env node
/**
 * Builds the seated figures from their transparent 3:4 masters (living meeting, 2026-12-22; whole cast, 2026-12-23).
 *
 *   node scripts/build-figures.mjs <work dir> [--trial]
 *
 * The work dir (project files `cast/figures/work`) holds `<n>-<side|front>-<pose>@<gesture>.webp`, the plain listening base
 * of each angle, and `assign.json`: which gesture each person uses for each mood. Heads share one place in the frame, so a
 * mood change never jumps. Writes public/figures/cast-<n>/<angle>-<pose>.webp and src/data/cast/figures.json.
 * A person is built only when every pose of an angle is painted. `--trial` builds only the living meeting's four.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const POSES = ['listening', 'leaning-in', 'guarded', 'checking-out', 'speaking'];
const TRIAL = ['14-side', '39-front', '53-front', '33-side'];
const BUDGET_KB = 60;
const source = process.argv[2];
if (!source) throw new Error('Pass the work folder.');
const { poses, exit } = JSON.parse(readFileSync(join(source, 'assign.json'), 'utf8'));
const file = (name) => join(source, `${name}.webp`);
const gestures = POSES.map((pose) => [...new Set(Object.values(poses).map((set) => set[pose]))].sort());
const exits = [...new Set(Object.values(exit))].sort();
const letter = (index) => String.fromCharCode(97 + index);
const exitFile = (person) => ['front', 'side'].map((angle) => file(`${person}-${angle}-leaving@${exit[person]}`)).find(existsSync);

const jobs = Object.keys(poses)
  .filter((key) => !process.argv.includes('--trial') || TRIAL.includes(key))
  .filter((key) => exitFile(key.split('-')[0]) && POSES.every((pose) => existsSync(file(`${key}-${pose}@${poses[key][pose]}`))));

rmSync('public/figures', { recursive: true, force: true });
const manifest = {};
const browser = await chromium.launch();
await Promise.all(
  [0, 1, 2].map(async (worker) => {
    const page = await browser.newPage();
    for (const key of jobs.filter((_, index) => index % 3 === worker)) {
      const [person, angle] = key.split('-');
      const wanted = [
        ...POSES.map((pose) => ({ name: `${angle}-${pose}`, from: file(`${key}-${pose}@${poses[key][pose]}`), standing: false })),
        { name: `${angle}-leaving`, from: exitFile(person), standing: true }
      ];
      const url = (path) => `data:image/webp;base64,${readFileSync(path).toString('base64')}`;
      const built = await page.evaluate(
        async ({ base, wanted, budget }) => {
          const W = 600;
          const H = 800;
          const draw = async (src, place) => {
            const image = new Image();
            image.src = src;
            await image.decode();
            const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
            const context = canvas.getContext('2d', { willReadFrequently: true });
            context.imageSmoothingQuality = 'high';
            context.drawImage(image, place.x, place.y, W * place.scale, H * place.scale);
            const pixels = context.getImageData(0, 0, W, H);
            // A generated cut-out leaves a faint film on the empty ground; it would show as a box over the window.
            for (let i = 3; i < pixels.data.length; i += 4) if (pixels.data[i] < 12) pixels.data[i] = 0;
            context.putImageData(pixels, 0, 0);
            return { canvas, data: pixels.data };
          };
          // The crown: hair only, above any hand, so its width is the head's size.
          const crown = (data) => {
            const row = (y) => Array.from({ length: W }, (_, x) => x).filter((x) => data[(y * W + x) * 4 + 3] > 128);
            let top = 0;
            while (top < H - 40 && row(top).length < 6) top += 1;
            const band = row(top + 26);
            return { top, width: band.at(-1) - band[0], middle: (band[0] + band.at(-1)) / 2 };
          };
          const plain = { x: 0, y: 0, scale: 1 };
          const head = crown((await draw(base, plain)).data);
          const target = { middle: W / 2, top: Math.round(H * 0.245) };
          const out = [];
          for (const item of wanted) {
            const own = crown((await draw(item.src, plain)).data);
            const ratio = head.width / own.width;
            // A pose painted closer or further away than its base is brought back to the same head size.
            const drifted = Math.abs(1 - ratio) > 0.07 && ratio > 0.65 && ratio < 1.5;
            const scale = drifted ? ratio : 1;
            const recentre = drifted || item.standing || Math.abs(own.top - head.top) > H * 0.05;
            const from = recentre ? own : head;
            const top = item.standing ? H * 0.1 : target.top;
            const { canvas } = await draw(item.src, { scale, x: target.middle - from.middle * scale, y: top - from.top * scale });
            let quality = 0.82;
            let url = canvas.toDataURL('image/webp', quality);
            while ((url.length * 0.75) / 1024 > budget && quality > 0.6) url = canvas.toDataURL('image/webp', (quality -= 0.04));
            out.push({ name: item.name, url, scale });
          }
          return out;
        },
        { base: url(file(`${key}-listening`)), wanted: wanted.map((item) => ({ ...item, src: url(item.from) })), budget: BUDGET_KB }
      );
      mkdirSync(`public/figures/cast-${person}`, { recursive: true });
      for (const { name, url: data, scale } of built) {
        const bytes = Buffer.from(data.split(',')[1], 'base64');
        if (bytes.length / 1024 > BUDGET_KB) throw new Error(`${person} ${name} is over ${BUDGET_KB} KB`);
        writeFileSync(`public/figures/cast-${person}/${name}.webp`, bytes);
        if (scale !== 1) console.log(`cast-${person} ${name} rescaled ${scale.toFixed(2)}`);
      }
      const code = POSES.map((pose, index) => letter(gestures[index].indexOf(poses[key][pose]))).join('') + letter(exits.indexOf(exit[person]));
      manifest[key] = code;
    }
  })
);
await browser.close();
writeFileSync('src/data/cast/figures.json', `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 0)}\n`);
console.log(`${jobs.length} of ${Object.keys(poses).length} seated angles built`);
