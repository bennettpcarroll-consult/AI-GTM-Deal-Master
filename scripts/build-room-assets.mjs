#!/usr/bin/env node
/**
 * Builds every boardroom's web images from its painted masters (multi-room registry, 2026-12-20).
 *
 *   node scripts/build-room-assets.mjs [raw root]
 *
 * The raw root (default: the project files' `rooms/`, or $ROOM_RAW) holds one folder per room. The masters stay out
 * of the repo and the site, because public/ ships every file it holds:
 *   _shared/raw/table-foreground.png, _shared/raw/prop-*.png   cut-outs every room shares (real alpha required)
 *   _shared/raw/bg-{deal-center,huddle,skills-library,settings-study}.png   the page and huddle backdrops (any size: trimmed
 *                                                               where painted on a paper margin, then cropped to 16:9)
 *   <room id>/raw/bg.png                                        the room's one background (else bg-neutral.png,
 *                                                               else the folder's only .png or .jpg)
 *   _art/raw/<name>.{webp,png}                                   painted cut-outs on white (props, Deal Desk stamps, Skills
 *                                                               spots): the white is cut to transparency here, see ART
 * Folders starting with `_` other than `_shared` and `_art` are archives and are skipped.
 *
 * It uses the Chromium Playwright already ships (no image dependency) and:
 *   1. checks every master is the table's exact 16:9 size, so one shared tabletop lies on every room without a seam;
 *   2. writes each background opaque at 1920x1080 (quality 0.82) and 960x540 (0.80) to public/rooms/<id>/bg-*.webp,
 *      stepping the desktop quality down (not below 0.60) until it fits 160 KB, and fails if it still does not;
 *   3. writes the shared tabletop and props to public/rooms/_shared/ (props cropped to their painted pixels), and the
 *      two scene backdrops opaque at 1920x1080 and 960x540, the desktop one inside 140 KB;
 *   4. cuts each `_art` object off its white ground (flood from the edges; stamps stay on white for multiply), crops
 *      it to its painted pixels and writes two widths inside its budget (see ART);
 *   5. fails fast when the built rooms and `ROOM_IDS` in src/lib/room-stages.ts differ, either way.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// Playwright's Chromium is the image encoder (no image dependency); require() resolves it as the earlier .cjs did.
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW_ROOT = process.argv[2] ?? process.env.ROOM_RAW ?? '/mnt/project-files/rooms';
const PUBLIC_ROOMS = path.join(ROOT, 'public', 'rooms');
const BG_BUDGET_KB = 160;
const BG_SIZES = [
  { suffix: '1920', width: 1920, quality: 0.82, budget: BG_BUDGET_KB },
  { suffix: '960', width: 960, quality: 0.8 }
];
const SCENE_BUDGET_KB = 140;
/** The Deal page and huddle backdrops: `trim` is the share of each edge cut first (the huddle has a paper margin). */
const SCENES = [
  { name: 'bg-deal-center', trim: 0 },
  { name: 'bg-huddle', trim: 0.04 },
  { name: 'bg-skills-library', trim: 0 },
  { name: 'bg-settings-study', trim: 0 },
  { name: 'bg-onboarding-threshold', trim: 0 },
  { name: 'bg-hero-boardroom', trim: 0 }
];
const SCENE_SIZES = [
  { suffix: '1920', width: 1920, height: 1080, quality: 0.82, budget: SCENE_BUDGET_KB },
  { suffix: '960', width: 960, height: 540, quality: 0.8 }
];
const SHARED_SIZES = [
  { suffix: '1920', width: 1920, quality: 0.82 },
  { suffix: '960', width: 960, quality: 0.8 }
];

/**
 * Painted cut-outs on white (2026-12-21, Benney's Nano Banana batch). `cut`: 'object' floods the white in from the
 * edges (paper inside an inked outline stays opaque, soft shadows fade out); 'ink' keeps a stamp on its white, cropped
 * to the ink, for `mix-blend-multiply` (a stamp has no paper of its own). Two widths each: 2x and 1x of the largest size the page shows.
 */
const ART = [
  ...['cost-sheet-v2', 'security-brief', 'redline-msa', 'competitor-battlecard', 'mutual-action-plan'].map((name) => ({
    name: `prop-${name}`,
    out: 'rooms/_shared/props',
    cut: 'object',
    sizes: [{ suffix: '480', width: 480, quality: 0.82, budget: 40 }, { suffix: '240', width: 240, quality: 0.8 }]
  })),
  ...['approved', 'held', 'slipped'].map((name) => ({
    name: `stamp-${name}`,
    out: 'art/stamps',
    cut: 'ink',
    sizes: [{ suffix: '560', width: 560, quality: 0.84, budget: 24 }, { suffix: '280', width: 280, quality: 0.82 }]
  })),
  ...['competition', 'regulation', 'market', 'cadence-ledger', 'huddle-clip'].map((name) => ({
    name: `spot-${name}`,
    out: 'art/spots',
    cut: 'object',
    sizes: [{ suffix: '256', width: 256, quality: 0.84, budget: 24 }, { suffix: '128', width: 128, quality: 0.82 }]
  })),
  {
    name: 'spot-brief-crest',
    out: 'art/spots',
    cut: 'object',
    sizes: [{ suffix: '1120', width: 1120, quality: 0.84, budget: 40 }, { suffix: '560', width: 560, quality: 0.82 }]
  },
  ...['compute', 'foundation-models', 'data-context', 'agentic-harness', 'vertical-agents'].map((name) => ({
    name: `emblem-${name}`,
    out: 'art/emblems',
    cut: 'object',
    square: true,
    sizes: [{ suffix: '96', width: 96, quality: 0.86, budget: 8 }, { suffix: '48', width: 48, quality: 0.84 }]
  }))
];

if (!fs.existsSync(RAW_ROOT)) {
  console.error(`No raw root at ${RAW_ROOT}. Usage: node scripts/build-room-assets.mjs <raw root>`);
  process.exit(1);
}

const registry = [...fs.readFileSync(path.join(ROOT, 'src/lib/room-stages.ts'), 'utf8').matchAll(/^export const ROOM_IDS = \[([^\]]*)\]/gm)]
  .flatMap((match) => [...match[1].matchAll(/'([a-z0-9-]+)'/g)].map((id) => id[1]));
if (registry.length === 0) throw new Error('ROOM_IDS not found in src/lib/room-stages.ts');

/** The room's one background master: bg.png, then bg-neutral.png, then the folder's only image. */
function backgroundOf(dir) {
  for (const name of ['bg.png', 'bg-neutral.png']) if (fs.existsSync(path.join(dir, name))) return path.join(dir, name);
  const images = fs.readdirSync(dir).filter((file) => /\.(png|jpe?g)$/i.test(file));
  return images.length === 1 ? path.join(dir, images[0]) : null;
}

const encode = async (page, file, sizes, { crop = false, opaque = false, trim = 0 } = {}) => {
  const mime = /\.jpe?g$/i.test(file) ? 'image/jpeg' : 'image/png';
  const dataUrl = `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
  return page.evaluate(
    async ({ dataUrl, sizes, crop, opaque, trim }) => {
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
      let box = crop && maxX > minX ? { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } : { x: 0, y: 0, w: full.width, h: full.height };
      if (trim > 0) {
        const dx = Math.round(full.width * trim), dy = Math.round(full.height * trim);
        box = { x: dx, y: dy, w: full.width - 2 * dx, h: full.height - 2 * dy };
      }
      const out = [];
      for (const { width, height, quality, budget } of sizes) {
        const canvas = document.createElement('canvas');
        let src = box;
        if (height) {
          // Cover a fixed frame: crop the box to its aspect around the centre.
          const want = width / height;
          src = box.w / box.h > want
            ? { x: box.x + Math.round((box.w - box.h * want) / 2), y: box.y, w: Math.round(box.h * want), h: box.h }
            : { x: box.x, y: box.y + Math.round((box.h - box.w / want) / 2), w: box.w, h: Math.round(box.w / want) };
          canvas.width = width;
          canvas.height = height;
        } else {
          const scale = width / full.width;
          canvas.width = Math.round(box.w * scale);
          canvas.height = Math.round(box.h * scale);
        }
        const c = canvas.getContext('2d', { alpha: !opaque });
        if (opaque) {
          c.fillStyle = '#fff';
          c.fillRect(0, 0, canvas.width, canvas.height);
        }
        c.imageSmoothingQuality = 'high';
        c.drawImage(full, src.x, src.y, src.w, src.h, 0, 0, canvas.width, canvas.height);
        let q = quality;
        let url = canvas.toDataURL('image/webp', q);
        // base64 is 4/3 of the bytes
        while (budget && (url.length - url.indexOf(',') - 1) * 0.75 > budget * 1024 && q > 0.6) {
          q = Math.round((q - 0.02) * 100) / 100;
          url = canvas.toDataURL('image/webp', q);
        }
        out.push({ url, quality: q, w: canvas.width, h: canvas.height });
      }
      return { width: full.width, height: full.height, clear, box, out };
    },
    { dataUrl, sizes, crop, opaque, trim }
  );
};

const write = (dir, name, result, sizes) =>
  result.out.map(({ url, quality, w, h }, i) => {
    const buffer = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(path.join(dir, `${name}-${sizes[i].suffix}.webp`), buffer);
    return { kb: Math.round(buffer.length / 1024), quality, size: `${w}x${h}` };
  });

/** Cuts a painted master off its white ground (see ART), crops it to what is painted, and encodes each width. */
const cutOut = async (page, file, sizes, cut, square = false) => {
  const mime = /\.png$/i.test(file) ? 'image/png' : 'image/webp';
  const dataUrl = `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
  return page.evaluate(
    async ({ dataUrl, sizes, cut, square }) => {
      const image = new Image();
      image.src = dataUrl;
      await image.decode();
      const w = image.naturalWidth, h = image.naturalHeight;
      const full = document.createElement('canvas');
      full.width = w;
      full.height = h;
      const ctx = full.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const img = ctx.getImageData(0, 0, w, h);
      const d = img.data;
      const n = w * h;
      // How far each pixel is from white: the darkest channel's distance.
      const dev = new Uint8Array(n);
      for (let p = 0; p < n; p += 1) dev[p] = 255 - Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
      const FLOOR = 8, EDGE = 18;
      if (cut === 'ink') {
        // A stamp keeps its white and is multiplied into the page (`mix-blend-multiply`): white vanishes, ink stays, and
        // an opaque file is a third of an alpha one. Only the crop needs the ink: paper grain under 40 is not ink.
        for (let p = 0; p < n; p += 1) d[p * 4 + 3] = dev[p] > 40 ? 255 : 0;
      } else {
        // Flood the near-white in from the edges; what it reaches fades out by its distance from white.
        const ground = new Uint8Array(n);
        const queue = new Int32Array(n);
        let head = 0, tail = 0;
        const seed = (p) => { if (!ground[p] && dev[p] <= EDGE) { ground[p] = 1; queue[tail++] = p; } };
        for (let x = 0; x < w; x += 1) { seed(x); seed((h - 1) * w + x); }
        for (let y = 0; y < h; y += 1) { seed(y * w); seed(y * w + w - 1); }
        while (head < tail) {
          const p = queue[head++], x = p % w;
          if (x > 0) seed(p - 1);
          if (x < w - 1) seed(p + 1);
          if (p >= w) seed(p - w);
          if (p < n - w) seed(p + w);
        }
        for (let p = 0; p < n; p += 1) {
          if (!ground[p]) continue;
          const a = Math.max(0, Math.min(1, (dev[p] - FLOOR) / (EDGE - FLOOR)));
          for (let c = 0; c < 3; c += 1) d[p * 4 + c] = a > 0 ? Math.max(0, Math.round(255 - (255 - d[p * 4 + c]) / a)) : 255;
          d[p * 4 + 3] = Math.round(a * 255);
        }
      }
      ctx.putImageData(img, 0, 0);
      let minX = w, minY = h, maxX = 0, maxY = 0;
      for (let p = 0; p < n; p += 1) {
        if (d[p * 4 + 3] > 8) {
          const x = p % w, y = (p / w) | 0;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
      const box = { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
      if (cut === 'ink') {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(image, 0, 0);
      }
      const out = [];
      for (const { width, quality, budget } of sizes) {
        const canvas = document.createElement('canvas');
        // An emblem fits a square (a tall server rack and a flat book stack read at one size); the rest keep their width.
        const scale = square ? width / Math.max(box.w, box.h) : width / box.w;
        canvas.width = Math.round(box.w * scale);
        canvas.height = Math.round(box.h * scale);
        const c = canvas.getContext('2d', { alpha: cut !== 'ink' });
        c.imageSmoothingQuality = 'high';
        c.drawImage(full, box.x, box.y, box.w, box.h, 0, 0, canvas.width, canvas.height);
        let q = quality;
        let url = canvas.toDataURL('image/webp', q);
        while (budget && (url.length - url.indexOf(',') - 1) * 0.75 > budget * 1024 && q > 0.6) {
          q = Math.round((q - 0.02) * 100) / 100;
          url = canvas.toDataURL('image/webp', q);
        }
        out.push({ url, quality: q, w: canvas.width, h: canvas.height });
      }
      return { out };
    },
    { dataUrl, sizes, cut, square }
  );
};

const problems = [];
const browser = await chromium.launch();
const page = await browser.newPage();

// 1. The shared tabletop and props: the camera every room is painted on.
const sharedRaw = path.join(RAW_ROOT, '_shared', 'raw');
const sharedOut = path.join(PUBLIC_ROOMS, '_shared');
fs.mkdirSync(sharedOut, { recursive: true });
const sharedNames = ['table-foreground', ...fs.readdirSync(sharedRaw).filter((f) => /^prop-.*\.png$/.test(f)).map((f) => f.replace(/\.png$/, ''))];
let camera = null;
for (const name of sharedNames) {
  const file = path.join(sharedRaw, `${name}.png`);
  if (!fs.existsSync(file)) throw new Error(`missing ${name}.png in ${sharedRaw}`);
  const result = await encode(page, file, SHARED_SIZES, { crop: name.startsWith('prop-') });
  if (result.clear === 0) problems.push(`_shared/${name}: no transparent pixels; re-export it with real alpha.`);
  if (name === 'table-foreground') camera = `${result.width}x${result.height}`;
  const sizes = write(sharedOut, name, result, SHARED_SIZES);
  console.log(`_shared/${name.padEnd(28)} ${sizes.map((s) => `${s.size} ${s.kb} KB`).join('   ')}`);
}

// 2. The Deal page and huddle backdrops, opaque and full-bleed.
for (const { name, trim } of SCENES) {
  const file = path.join(sharedRaw, `${name}.png`);
  if (!fs.existsSync(file)) {
    problems.push(`_shared/${name}: missing ${name}.png in ${sharedRaw}`);
    continue;
  }
  const result = await encode(page, file, SCENE_SIZES, { opaque: true, trim });
  const sizes = write(sharedOut, name, result, SCENE_SIZES);
  if (sizes[0].kb > SCENE_BUDGET_KB) problems.push(`_shared/${name}: ${sizes[0].kb} KB at quality ${sizes[0].quality}, budget ${SCENE_BUDGET_KB} KB`);
  console.log(`_shared/${name.padEnd(28)} ${sizes.map((s) => `${s.size} ${s.kb} KB q${s.quality}`).join('   ')}`);
}

// 3. One background per room.
const built = [];
for (const id of fs.readdirSync(RAW_ROOT).sort()) {
  if (id.startsWith('_')) continue;
  const rawDir = path.join(RAW_ROOT, id, 'raw');
  if (!fs.existsSync(rawDir)) continue;
  const file = backgroundOf(rawDir);
  if (!file) {
    problems.push(`${id}: no raw/bg.png, raw/bg-neutral.png or single image in ${rawDir}`);
    continue;
  }
  const result = await encode(page, file, BG_SIZES, { opaque: true });
  if (`${result.width}x${result.height}` !== camera) problems.push(`${id}: ${result.width}x${result.height}; the shared table is ${camera}. Paint it on the same camera.`);
  const outDir = path.join(PUBLIC_ROOMS, id);
  fs.mkdirSync(outDir, { recursive: true });
  const sizes = write(outDir, 'bg', result, BG_SIZES);
  if (sizes[0].kb > BG_BUDGET_KB) problems.push(`${id}: bg-1920 is ${sizes[0].kb} KB at quality ${sizes[0].quality}, budget ${BG_BUDGET_KB} KB`);
  built.push(id);
  console.log(`${id.padEnd(36)} ${sizes.map((s) => `${s.size} ${s.kb} KB q${s.quality}`).join('   ')}`);
}
// 4. Painted cut-outs: cut off their white, cropped, two widths each.
const artRaw = path.join(RAW_ROOT, '_art', 'raw');
for (const { name, out, cut, sizes, square } of ART) {
  const file = ['webp', 'png'].map((ext) => path.join(artRaw, `${name}.${ext}`)).find((candidate) => fs.existsSync(candidate));
  if (!file) {
    problems.push(`_art/${name}: missing ${name}.webp or .png in ${artRaw}`);
    continue;
  }
  const result = await cutOut(page, file, sizes, cut, square);
  const dir = path.join(ROOT, 'public', out);
  fs.mkdirSync(dir, { recursive: true });
  const written = write(dir, name, result, sizes);
  if (sizes[0].budget && written[0].kb > sizes[0].budget) problems.push(`_art/${name}: ${written[0].kb} KB, budget ${sizes[0].budget} KB`);
  console.log(`${out}/${name.padEnd(30)} ${written.map((w) => `${w.size} ${w.kb} KB q${w.quality}`).join('   ')}`);
}
await browser.close();

// 5. The registry and the built rooms must agree, both ways.
for (const id of registry) {
  if (!built.includes(id) && !fs.existsSync(path.join(PUBLIC_ROOMS, id, 'bg-1920.webp'))) problems.push(`${id}: in ROOM_IDS but has no master and no built background`);
}
for (const id of built) if (!registry.includes(id)) problems.push(`${id}: built but not in ROOM_IDS (src/lib/room-stages.ts)`);
console.log(`Rooms: ${built.join(', ')}`);

if (problems.length) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
