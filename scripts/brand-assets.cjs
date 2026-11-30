/**
 * Renders the Deal Master brand files from the mark's geometry (src/components/logo.tsx):
 * src/app/icon.svg, src/app/favicon.ico (16/32/48), src/app/apple-icon.png (180),
 * src/app/opengraph-image.png (1200x630) and public/brand/mark.svg.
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
const fontCss = `@font-face{font-family:B;src:${woff('bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')};font-weight:200 800}
@font-face{font-family:G;src:${woff('geist/files/geist-latin-wght-normal.woff2')};font-weight:100 900}
*{margin:0;box-sizing:border-box}html,body{background:#fff}`;

const og = `<!doctype html><meta charset="utf-8"><style>${fontCss}
body{width:1200px;height:630px;position:relative;overflow:hidden;font-family:G;color:#0e1116}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgb(14 17 22/.13) 1.2px,transparent 1.4px);background-size:28px 28px;
 -webkit-mask-image:radial-gradient(ellipse 75% 70% at 30% 45%,#000 30%,transparent 85%)}
.wrap{position:absolute;left:88px;top:118px;right:88px;bottom:72px;display:flex;flex-direction:column}
.lock{display:flex;align-items:center;gap:28px}.lock svg{width:128px;height:128px}
h1{font-family:B;font-weight:800;font-size:128px;letter-spacing:-.055em;line-height:.9;margin-left:-.04em}
p{font-family:B;font-weight:800;font-size:60px;letter-spacing:-.035em;margin-top:44px}
.c{position:relative;display:inline-block;margin-right:.12em}.c svg{position:absolute;left:-9%;top:-22%;width:118%;height:144%;overflow:visible}
.g{background:linear-gradient(90deg,#d9480f,#c2255c,#7048e8);-webkit-background-clip:text;color:transparent}
.foot{margin-top:auto;display:flex;justify-content:space-between;font-size:20px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#5e6672}
.foot b{color:#0e1116;font-weight:700}</style>
<div class="dots"></div><div class="wrap">
<div class="lock"><svg viewBox="0 0 64 64"><defs>${grad('og')}</defs>${markBody('og')}</svg><h1>Deal Master</h1></div>
<p><span class="c">Own GTM<svg viewBox="0 0 400 150" preserveAspectRatio="none"><defs><linearGradient id="ink" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9480f"/><stop offset=".5" stop-color="#c2255c"/><stop offset="1" stop-color="#7048e8"/></linearGradient></defs><path fill="none" stroke="url(#ink)" stroke-width="3" stroke-linecap="round" d="M58 34 C150 6 330 8 378 52 C410 84 360 128 250 138 C140 148 30 132 18 92 C8 58 60 30 140 22"/></svg></span> <span class="g">in the AI era.</span></p>
<div class="foot"><span>For Sellers and Revenue Leaders</span><b>dealmaster.tech</b></div></div>`;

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
    const buf = await page.screenshot({ omitBackground: !!opts.transparent, clip: { x: 0, y: 0, width: w, height: h } });
    await page.close();
    return buf;
  };
  writeFileSync(path.join(root, 'src/app/icon.svg'), iconSvg);
  writeFileSync(path.join(root, 'public/brand/mark.svg'), markSvg);
  const icoFrames = [];
  for (const size of [16, 32, 48]) icoFrames.push({ size, buf: await shot(tile(size, 0), size, size, { transparent: true }) });
  writeFileSync(path.join(root, 'src/app/favicon.ico'), ico(icoFrames));
  writeFileSync(path.join(root, 'src/app/apple-icon.png'), await shot(tile(180, 26), 180, 180));
  writeFileSync(path.join(root, 'src/app/opengraph-image.png'), await shot(og, 1200, 630));
  await browser.close();
  console.log('brand assets written');
})();
