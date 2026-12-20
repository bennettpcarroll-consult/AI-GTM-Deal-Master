#!/usr/bin/env node
/**
 * Builds a boardroom stage's web images from its painted masters (Pilot #1, fsi-glass-boardroom, 2026-12-20).
 *
 *   node scripts/build-room-assets.cjs <raw dir> [room id]
 *
 * The masters are 2720x1530 PNGs kept outside the repo (project files `rooms/<id>/raw/`): exterior-neutral,
 * exterior-guarded, exterior-approved, room-shell, table-foreground and any prop-*.png. The script uses the
 * Chromium Playwright already ships (no image dependency), and:
 *   1. checks the cut-out layers (room-shell, table-foreground, props) carry real alpha, and fails if one is flat;
 *   2. checks every layer has the room shell's exact size, so the layers stack pixel for pixel;
 *   3. writes WebP at 1920 wide (quality 0.82) and 960 wide (0.80) to public/rooms/<id>/, props cropped to their
 *      painted pixels;
 *   4. fails when the first paint on desktop (exterior-neutral, room-shell, table-foreground) is over 450 KB.
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const raw = process.argv[2];
const room = process.argv[3] ?? 'fsi-glass-boardroom';
if (!raw) {
  console.error('Usage: node scripts/build-room-assets.cjs <raw dir> [room id]');
  process.exit(1);
}
const OUT = path.join(ROOT, 'public', 'rooms', room);
const LAYERS = ['exterior-neutral', 'exterior-guarded', 'exterior-approved', 'room-shell', 'table-foreground'];
const CUTOUTS = new Set(['room-shell', 'table-foreground']);
const FIRST_PAINT = ['exterior-neutral', 'room-shell', 'table-foreground'];
const BUDGET_KB = 450;
const SIZES = [
  { suffix: '1920', width: 1920, quality: 0.82 },
  { suffix: '960', width: 960, quality: 0.8 }
];

(async () => {
  const props = fs.readdirSync(raw).filter((file) => /^prop-.*\.png$/.test(file)).map((file) => file.replace(/\.png$/, ''));
  const names = [...LAYERS, ...props];
  for (const name of names) if (!fs.existsSync(path.join(raw, `${name}.png`))) throw new Error(`missing ${name}.png in ${raw}`);
  fs.mkdirSync(OUT, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const problems = [];
  const written = {};
  let shellSize = null;

  for (const name of names) {
    const dataUrl = `data:image/png;base64,${fs.readFileSync(path.join(raw, `${name}.png`)).toString('base64')}`;
    const result = await page.evaluate(
      async ({ dataUrl, sizes, crop }) => {
        const image = new Image();
        image.src = dataUrl;
        await image.decode();
        const full = document.createElement('canvas');
        full.width = image.naturalWidth;
        full.height = image.naturalHeight;
        const ctx = full.getContext('2d');
        ctx.drawImage(image, 0, 0);
        const { data } = ctx.getImageData(0, 0, full.width, full.height);
        let clear = 0;
        let minX = full.width, minY = full.height, maxX = 0, maxY = 0;
        for (let i = 3, p = 0; i < data.length; i += 4, p += 1) {
          if (data[i] < 250) clear += 1;
          if (data[i] > 8) {
            const x = p % full.width, y = (p / full.width) | 0;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
        const box = crop && maxX > minX ? { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } : { x: 0, y: 0, w: full.width, h: full.height };
        const out = sizes.map(({ width, quality }) => {
          const scale = width / full.width;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(box.w * scale);
          canvas.height = Math.round(box.h * scale);
          const c = canvas.getContext('2d');
          c.imageSmoothingQuality = 'high';
          c.drawImage(full, box.x, box.y, box.w, box.h, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/webp', quality);
        });
        return { width: full.width, height: full.height, clear, box, out };
      },
      { dataUrl, sizes: SIZES, crop: name.startsWith('prop-') }
    );

    if (name === 'room-shell') shellSize = `${result.width}x${result.height}`;
    if ((CUTOUTS.has(name) || name.startsWith('prop-')) && result.clear === 0) {
      problems.push(`${name}: no transparent pixels; it was flattened on white. Re-export it with real alpha.`);
    }
    written[name] = { size: `${result.width}x${result.height}`, box: result.box, kb: {} };
    result.out.forEach((url, i) => {
      const buffer = Buffer.from(url.split(',')[1], 'base64');
      fs.writeFileSync(path.join(OUT, `${name}-${SIZES[i].suffix}.webp`), buffer);
      written[name].kb[SIZES[i].suffix] = Math.round(buffer.length / 1024);
    });
  }
  await browser.close();

  for (const name of names) if (written[name].size !== shellSize) problems.push(`${name}: ${written[name].size}, room-shell is ${shellSize}; layers must match pixel for pixel.`);
  const firstPaint = FIRST_PAINT.reduce((total, name) => total + written[name].kb['1920'], 0);
  if (firstPaint > BUDGET_KB) problems.push(`first paint on desktop is ${firstPaint} KB, budget ${BUDGET_KB} KB`);

  for (const name of names) {
    const { box, kb } = written[name];
    console.log(`${name.padEnd(20)} 1920: ${String(kb['1920']).padStart(4)} KB  960: ${String(kb['960']).padStart(4)} KB${name.startsWith('prop-') ? `  crop ${box.x},${box.y} ${box.w}x${box.h}` : ''}`);
  }
  console.log(`First paint (desktop): ${firstPaint} KB of ${BUDGET_KB} KB`);
  if (problems.length) {
    for (const problem of problems) console.error(problem);
    process.exit(1);
  }
})();
