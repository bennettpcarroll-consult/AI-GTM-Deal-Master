/**
 * Renders the Deal Master brand files from the mark's geometry (src/components/logo.tsx):
 * src/app/icon.svg, src/app/favicon.ico (16/32/48), src/app/apple-icon.png (180),
 * src/app/opengraph-image.jpg (1200x630) and public/brand/mark.svg.
 * Run by hand after changing the mark: node scripts/brand-assets.cjs (needs Playwright + Chromium).
 */
const { readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const src = readFileSync(path.join(root, 'src/components/logo.tsx'), 'utf8');
const BARS = src.match(/MARK_BARS = '([^']+)'/)[1];
const ARROW = src.match(/MARK_ARROW = '([^']+)'/)[1];
const STOPS = [...src.matchAll(/\['([.\d]+)', '(#[0-9a-f]{6})'\]/g)].map((m) => [m[1], m[2]]);

const grad = (id) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="4">${STOPS.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const markBody = (id) => `<path fill="#0e1116" d="${BARS}"/><path fill="url(#${id})" d="${ARROW}"/>`;
const markSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>${grad('dm')}</defs>${markBody('dm')}</svg>\n`;
/** The tab icon flips the ink bars to white on a dark browser theme, so they never vanish. */
const iconSvg = markSvg.replace('<defs>', '<style>@media (prefers-color-scheme: dark){.ink{fill:#fff}}</style><defs>').replace('<path fill="#0e1116"', '<path class="ink" fill="#0e1116"');

const fonts = path.join(root, 'node_modules/@fontsource-variable');
const woff = (f) => `url(data:font/woff2;base64,${readFileSync(path.join(fonts, f)).toString('base64')})`;
const fontCss = `@font-face{font-family:G;src:${woff('geist/files/geist-latin-wght-normal.woff2')};font-weight:100 900}
*{margin:0;box-sizing:border-box}html,body{background:#fff}`;

// The share image is the front door: its headline, and the people who open it (curriculum/front_door.json).
const door = JSON.parse(readFileSync(path.join(root, 'curriculum/front_door.json'), 'utf8'));
const figure = (person, view, pose) => `data:image/webp;base64,${readFileSync(path.join(root, `public/figures/cast-${person}/${view}-${pose}.webp`)).toString('base64')}`;
const { elena, malcolm, denise, hiroshi } = door.room.people;
const og = `<!doctype html><meta charset="utf-8"><style>${fontCss}
body{width:1200px;height:630px;position:relative;overflow:hidden;font-family:G;font-weight:500;color:#141715;text-align:center}
.lock{position:absolute;left:0;right:0;top:40px;display:flex;align-items:center;justify-content:center;gap:14px;font-size:34px;letter-spacing:-.035em}.lock svg{width:40px;height:40px}
h1{position:absolute;left:0;right:0;top:108px;font-weight:500;font-size:92px;letter-spacing:-.05em;line-height:.98;color:#1b3a2d}
img{position:absolute;transform:translateX(-50%)}.r{transform:translateX(-50%) scaleX(-1)}
.fade{position:absolute;left:0;right:0;bottom:0;height:190px;background:linear-gradient(to top,#fff 40%,rgb(255 255 255/0))}
p{position:absolute;left:0;right:0;bottom:34px;font-size:32px;letter-spacing:-.025em}</style>
<div class="lock"><svg viewBox="0 0 64 64"><defs>${grad('og')}</defs>${markBody('og')}</svg>Deal Master</div>
<h1>${door.headline.join('<br>')}</h1>
<img src="${figure(malcolm.person, 'front', 'guarded')}" style="left:500px;top:312px;width:240px"><img src="${figure(denise.person, 'front', 'leaning-in')}" style="left:700px;top:312px;width:240px">
<img src="${figure(elena.person, 'side', 'listening')}" style="left:235px;top:262px;width:330px"><img class="r" src="${figure(hiroshi.person, 'side', 'listening')}" style="left:965px;top:262px;width:330px">
<div class="fade"></div><p>${door.category}</p>`;

const tile = (size, pad) =>
  `<!doctype html><style>${fontCss}body{width:${size}px;height:${size}px;display:grid;place-items:center}svg{width:${size - 2 * pad}px;height:${size - 2 * pad}px}</style>${markSvg}`;

function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e); head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(buf.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
}

(async () => {
  const browser = await chromium.launch();
  const shot = async (html, w, h, opts = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const buf = await page.screenshot({ omitBackground: !!opts.transparent, clip: { x: 0, y: 0, width: w, height: h }, ...(opts.jpeg && { type: 'jpeg', quality: 86 }) });
    await page.close();
    return buf;
  };
  writeFileSync(path.join(root, 'src/app/icon.svg'), iconSvg);
  writeFileSync(path.join(root, 'public/brand/mark.svg'), markSvg);
  const icoFrames = [];
  for (const size of [16, 32, 48]) icoFrames.push({ size, buf: await shot(tile(size, 0), size, size, { transparent: true }) });
  writeFileSync(path.join(root, 'src/app/favicon.ico'), ico(icoFrames));
  writeFileSync(path.join(root, 'src/app/apple-icon.png'), await shot(tile(180, 26), 180, 180));
  writeFileSync(path.join(root, 'src/app/opengraph-image.jpg'), await shot(og, 1200, 630, { jpeg: true }));
  await browser.close();
  console.log('brand assets written');
})();
