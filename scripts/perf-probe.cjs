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
const ROUTES = ['/', '/connect/', '/start/', '/path/', '/brief/', '/skills/', '/room/1/drill-1/'];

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
  if (over.length) {
    for (const r of over) console.error(`Over budget: ${r.route} ships ${r.jsKb.toFixed(0)} KB gzip JS, budget ${budget[r.route] ?? 'missing'} KB.`);
    console.error('Make it lighter, or raise the budget in tests/rubric/perf-budget.json with the reason in the PR.');
    process.exit(1);
  }
  console.log('Every route is within its JS budget.');
}

main().catch((error) => { console.error(error); process.exit(1); });
