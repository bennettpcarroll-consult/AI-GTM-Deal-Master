/**
 * Perf probe (10x audit, D1 speed). Two modes.
 *
 *   node scripts/perf-probe.cjs                 Bytes: gzip JS + CSS each key route ships on first load,
 *                                               read from the static export in out/ (run STATIC_EXPORT=1 pnpm build first).
 *   node scripts/perf-probe.cjs --check         Same, and fail if a route is over its budget in tests/rubric/perf-budget.json.
 *   node scripts/perf-probe.cjs --browser URL   Field-like lab numbers on a mid phone (390x844, 4x CPU, Fast 4G):
 *                                               LCP, CLS, TBT and transferred bytes, median of 3 cold loads.
 *
 * The budget is a ratchet: lower a route's number in the same PR that makes it lighter. Raising one needs a
 * stated reason in the PR and the ledger (docs/qa-method.md, section 6). Reviewers' speed claims are reproduced here.
 */
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'out');
const BUDGET_FILE = path.join(ROOT, 'tests', 'rubric', 'perf-budget.json');

/** The routes a learner meets first. Same list the 10x briefs name as surfaces. */
const ROUTES = ['/', '/connect/', '/start/', '/path/', '/brief/', '/skills/', '/deal/', '/room/1/drill-1/'];

function gzipBytes(file) {
  return zlib.gzipSync(fs.readFileSync(file), { level: 9 }).length;
}

function routeBytes(route) {
  const html = path.join(OUT, route, 'index.html');
  if (!fs.existsSync(html)) throw new Error(`${route}: no ${path.relative(ROOT, html)}. Run STATIC_EXPORT=1 pnpm build.`);
  const text = fs.readFileSync(html, 'utf8');
  // Script tags and the flight payload both name chunks; every one listed is fetched on first load.
  const js = [...new Set(text.match(/static\/chunks\/[\w/\-.[\]]+\.js/g) ?? [])];
  const css = [...new Set(text.match(/static\/css\/[\w\-.]+\.css/g) ?? [])];
  const sum = (files) => files.reduce((total, file) => total + gzipBytes(path.join(OUT, '_next', file)), 0);
  const largest = js
    .map((file) => ({ file: path.basename(file), kb: gzipBytes(path.join(OUT, '_next', file)) / 1024 }))
    .sort((a, b) => b.kb - a.kb)[0];
  return { route, jsKb: sum(js) / 1024, cssKb: sum(css) / 1024, htmlKb: gzipBytes(html) / 1024, chunks: js.length, largest };
}

async function browserRun(base) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const rows = [];
  for (const route of ROUTES) {
    const runs = [];
    for (let i = 0; i < 3; i += 1) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      // Fast 4G as Lighthouse defines it: 150ms RTT, 1.6 Mbps down.
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 93_750 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      let transferred = 0;
      cdp.on('Network.loadingFinished', (event) => { transferred += event.encodedDataLength; });
      await page.addInitScript(() => {
        window.__perf = { lcp: 0, cls: 0, tbt: 0 };
        new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__perf.tbt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
      });
      await page.goto(`${base}${route}`, { waitUntil: 'load', timeout: 120_000 });
      await page.waitForTimeout(2500);
      const perf = await page.evaluate(() => window.__perf);
      runs.push({ ...perf, kb: transferred / 1024 });
      await context.close();
    }
    const median = (key) => runs.map((run) => run[key]).sort((a, b) => a - b)[1];
    rows.push({ route, lcpMs: median('lcp'), cls: median('cls'), tbtMs: median('tbt'), transferredKb: median('kb') });
  }
  await browser.close();
  return rows;
}

const PNG_MAX_KB = 100;
const HOME_TOTAL_MAX_KB = 250;
const ROUTE_TOTAL_MAX_KB = 1024;
const HOME_MIN_STATIC_WORDS = 200;

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

/**
 * 2026 Frontier CI Quality Ratchet (Wave 4): enforces zero megabyte PNG bloat, zero preloaded
 * audio streams in static HTML, strict total gzip transfer ceilings, and a pre-JS semantic floor on /.
 */
function frontierHygieneErrors(rows) {
  const errors = [];
  // 1. Zero PNG bloat > 100 KB anywhere in public/
  const publicDir = path.join(ROOT, 'public');
  for (const file of walkFiles(publicDir)) {
    if (!file.toLowerCase().endsWith('.png')) continue;
    const kb = fs.statSync(file).size / 1024;
    if (kb > PNG_MAX_KB) {
      errors.push(`PNG bloat: ${path.relative(ROOT, file)} is ${kb.toFixed(1)} KB (max ${PNG_MAX_KB} KB). Convert to WebP or SVG.`);
    }
  }
  // 2. Total first-load static gzip transfer ceiling (JS + CSS + HTML) and zero preloaded audio
  for (const r of rows) {
    const totalKb = r.jsKb + r.cssKb + r.htmlKb;
    const ceiling = r.route === '/' ? HOME_TOTAL_MAX_KB : ROUTE_TOTAL_MAX_KB;
    if (totalKb > ceiling) {
      errors.push(`Total transfer over budget: ${r.route} ships ${totalKb.toFixed(0)} KB gzip (JS+CSS+HTML), max ${ceiling} KB.`);
    }
    const html = fs.readFileSync(path.join(OUT, r.route, 'index.html'), 'utf8');
    if (/<link[^>]+rel=["']preload["'][^>]*\.(mp3|wav|ogg)/i.test(html) || /<audio[^>]+preload=["']auto["']/i.test(html)) {
      errors.push(`Eager audio preload detected in ${r.route} HTML: keep audio strictly on-demand.`);
    }
  }
  // 3. Pre-JS static HTML semantic floor on / (Server Component h1 >= 28px via t-display, >= 200 visible words)
  const homeHtml = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
  const h1Match = homeHtml.match(/<h1[^>]*class=["']([^"']*)["'][^>]*>([\s\S]*?)<\/h1>/i);
  if (!h1Match || !/\bt-display\b/.test(h1Match[1])) {
    errors.push('Static / HTML missing <h1 class="... t-display ..."> (pre-JS headline floor).');
  }
  const mainStart = homeHtml.indexOf('<main');
  const mainEnd = homeHtml.indexOf('</main>');
  const mainSlice = mainStart >= 0 && mainEnd > mainStart ? homeHtml.slice(mainStart, mainEnd + 7) : homeHtml;
  const visibleWords = mainSlice
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean).length;
  if (visibleWords < HOME_MIN_STATIC_WORDS) {
    errors.push(`Static / HTML has only ${visibleWords} visible words (min ${HOME_MIN_STATIC_WORDS} pre-JS semantic floor).`);
  }
  return errors;
}

async function main() {
  const args = process.argv.slice(2);
  const browserAt = args.indexOf('--browser');
  if (browserAt >= 0) {
    const base = (args[browserAt + 1] ?? 'https://dealmaster.tech').replace(/\/$/, '');
    const rows = await browserRun(base);
    console.log(`| Route | LCP ms | CLS | TBT ms | Transferred KB |\n| --- | --- | --- | --- | --- |`);
    for (const r of rows) console.log(`| \`${r.route}\` | ${Math.round(r.lcpMs)} | ${r.cls.toFixed(3)} | ${Math.round(r.tbtMs)} | ${Math.round(r.transferredKb)} |`);
    return;
  }
  const rows = ROUTES.map(routeBytes);
  console.log(`| Route | JS gzip KB | CSS gzip KB | HTML gzip KB | Chunks | Largest chunk |\n| --- | --- | --- | --- | --- | --- |`);
  for (const r of rows) {
    console.log(`| \`${r.route}\` | ${r.jsKb.toFixed(0)} | ${r.cssKb.toFixed(0)} | ${r.htmlKb.toFixed(0)} | ${r.chunks} | ${r.largest.file} (${r.largest.kb.toFixed(0)} KB) |`);
  }
  if (!args.includes('--check')) return;
  const budget = JSON.parse(fs.readFileSync(BUDGET_FILE, 'utf8')).jsGzipKb;
  const over = rows.filter((r) => budget[r.route] === undefined || r.jsKb > budget[r.route]);
  const hygiene = frontierHygieneErrors(rows);
  if (over.length || hygiene.length) {
    for (const r of over) console.error(`Over budget: ${r.route} ships ${r.jsKb.toFixed(0)} KB gzip JS, budget ${budget[r.route] ?? 'missing'} KB.`);
    if (over.length) console.error('Make it lighter, or raise the budget in tests/rubric/perf-budget.json with the reason in the PR.');
    for (const message of hygiene) console.error(`Frontier hygiene failure: ${message}`);
    process.exit(1);
  }
  console.log('Every route is within its JS budget and passes 2026 frontier hygiene checks.');
}

main().catch((error) => { console.error(error); process.exit(1); });
