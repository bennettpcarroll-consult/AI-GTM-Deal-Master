#!/usr/bin/env node
/**
 * Builds the seated figures from their transparent 3:4 masters (living meeting, 2026-12-22; whole cast, 2026-12-23).
 *
 *   node scripts/build-figures.mjs <work dir> [--trial]
 *
 * The work dir (project files `cast/figures/work`) holds `<n>-<side|front>-<pose>@<gesture>.webp`, the plain listening base
 * of each angle, `assign.json` (which gesture each person uses for each mood) and `heads.json` (where each head is, from
 * `scripts/figure-heads.py`). Every head is drawn at one size, and its place and tilt go into the manifest, so the room can
 * carry the head from pose to pose. Writes public/figures/cast-<n>/<angle>-<pose>.webp and src/data/cast/figures.json.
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
const heads = JSON.parse(readFileSync(join(source, 'heads.json'), 'utf8'));
const file = (name) => join(source, `${name}.webp`);
const gestures = POSES.map((pose) => [...new Set(Object.values(poses).map((set) => set[pose]))].sort());
const exits = [...new Set(Object.values(exit))].sort();
const letter = (index) => String.fromCharCode(97 + index);
const exitName = (person) => ['front', 'side'].map((angle) => `${person}-${angle}-leaving@${exit[person]}`).find((name) => existsSync(file(name)));
/** A listening head stands here in the 600x800 frame; someone leaving stands this much taller. */
const HEAD_TOP = 196;
const STAND = 116;
/** A lean reads as a lean up to here; further would look like a slide. */
const REACH = 36;
const TILT = 5;
const within = (value, most) => Math.round(Math.max(-most, Math.min(most, value)));

const jobs = Object.keys(poses)
  .filter((key) => !process.argv.includes('--trial') || TRIAL.includes(key))
  .filter((key) => exitName(key.split('-')[0]) && POSES.every((pose) => existsSync(file(`${key}-${pose}@${poses[key][pose]}`))));

rmSync('public/figures', { recursive: true, force: true });
const manifest = {};
const browser = await chromium.launch();
await Promise.all(
  [0, 1, 2].map(async (worker) => {
    const page = await browser.newPage();
    for (const key of jobs.filter((_, index) => index % 3 === worker)) {
      const [person, angle] = key.split('-');
      const [baseX, baseY] = heads[`${key}-listening`];
      const place = (name, standing = false) => {
        const [x, y, size, tilt, match] = heads[name];
        const [ownX, ownY] = standing ? heads[`${name.split('-').slice(0, 2).join('-')}-listening`] : [baseX, baseY];
        const move = [within((x - ownX) / size, REACH), standing ? -STAND : within((y - ownY) / size, REACH), within(tilt, TILT)];
        return { name, turned: match < 0.88, scale: 1 / size, headX: x, headY: y, move };
      };
      const wanted = [
        ...POSES.map((pose) => ({ to: `${angle}-${pose}`, ...place(`${key}-${pose}@${poses[key][pose]}`) })),
        { to: `${angle}-leaving`, ...place(exitName(person), true) }
      ];
      const url = (name) => `data:image/webp;base64,${readFileSync(file(name)).toString('base64')}`;
      const built = await page.evaluate(
        async ({ base, baseY, wanted, top, budget }) => {
          const W = 600;
          const H = 800;
          const draw = async (src, x, y, scale) => {
            const image = new Image();
            image.src = src;
            await image.decode();
            const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
            const context = canvas.getContext('2d', { willReadFrequently: true });
            context.imageSmoothingQuality = 'high';
            context.drawImage(image, x, y, W * scale, H * scale);
            const pixels = context.getImageData(0, 0, W, H);
            // A generated cut-out leaves a faint film on the empty ground; it would show as a box over the window.
            for (let i = 3; i < pixels.data.length; i += 4) if (pixels.data[i] < 12) pixels.data[i] = 0;
            context.putImageData(pixels, 0, 0);
            return canvas;
          };
          const plain = (await draw(base, 0, 0, 1)).getContext('2d').getImageData(0, 0, W, H).data;
          let crown = 0;
          while (crown < H && Array.from({ length: W }, (_, x) => plain[(crown * W + x) * 4 + 3] > 128).filter(Boolean).length < 6) crown += 1;
          const headY = top + (baseY - crown);
          const out = [];
          for (const item of wanted) {
            const canvas = await draw(item.src, W / 2 + item.move[0] - item.headX * item.scale, headY + item.move[1] - item.headY * item.scale, item.scale);
            let quality = 0.82;
            let url = canvas.toDataURL('image/webp', quality);
            while ((url.length * 0.75) / 1024 > budget && quality > 0.6) url = canvas.toDataURL('image/webp', (quality -= 0.04));
            out.push({ name: item.to, url });
          }
          return out;
        },
        { base: url(`${key}-listening`), baseY, wanted: wanted.map((item) => ({ ...item, src: url(item.name) })), top: HEAD_TOP, budget: BUDGET_KB }
      );
      mkdirSync(`public/figures/cast-${person}`, { recursive: true });
      for (const { name, url: data } of built) {
        const bytes = Buffer.from(data.split(',')[1], 'base64');
        if (bytes.length / 1024 > BUDGET_KB) throw new Error(`${person} ${name} is over ${BUDGET_KB} KB`);
        writeFileSync(`public/figures/cast-${person}/${name}.webp`, bytes);
      }
      const code = POSES.map((pose, index) => letter(gestures[index].indexOf(poses[key][pose]))).join('') + letter(exits.indexOf(exit[person]));
      // [gesture letters, poses with the head turned, then sideways, down and tilt of the head in each seated pose]
      const turned = wanted.map((item, index) => (item.turned ? index : '')).join('');
      manifest[key] = [code, turned, ...wanted.slice(0, POSES.length).flatMap((item) => item.move)];
    }
  })
);
await browser.close();
writeFileSync('src/data/cast/figures.json', `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 0)}\n`);
console.log(`${jobs.length} of ${Object.keys(poses).length} seated angles built`);
