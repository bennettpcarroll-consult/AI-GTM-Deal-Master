import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { buildDealIndex } from '../../src/lib/curriculum/full';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { buildDealCatalog } from '../../src/lib/deal-catalog';
import { loadCompetition } from '../../src/lib/competition';
import { chooseMove, currentBeat, roomDone, setUpRoom } from '../../src/lib/deal-room';
import { allPaths, type PathKey } from '../../src/lib/paths';
import { TIERS } from '../../src/lib/curriculum/schema';
import budget from './perf-budget.json';

/**
 * Only the chosen deal loads (rigor audit 2026-12-21, wave 3). Every screen used to download all 87 deals; now it gets
 * the platform and a card per deal, and a deal's own lines when it is opened. The gates above read every file from disk,
 * so this one proves the browser's version plays the same.
 */
const root = process.cwd();
const full = loadCurriculum();

/** What the browser holds before any deal is opened: fresh modules, without the test setup's full curriculum. */
async function browser() {
  vi.resetModules();
  const load = await import('../../src/lib/curriculum/load');
  const deals = await import('../../src/lib/curriculum/deals');
  const room = await import('../../src/lib/deal-room');
  return { load, deals, room };
}

function play(engine: { setUpRoom: typeof setUpRoom; chooseMove: typeof chooseMove; currentBeat: typeof currentBeat; roomDone: typeof roomDone }, curriculum: typeof full, path: PathKey): string {
  const lines: string[] = [];
  for (const tier of TIERS) {
    for (const drillIndex of [0, 1, 2]) {
      const setup = engine.setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
      let state = setup.state;
      while (!engine.roomDone(state)) {
        lines.push(JSON.stringify(engine.currentBeat(setup.rc, state)));
        state = engine.chooseMove(setup.rc, state, 0).state;
      }
      lines.push(JSON.stringify(state.sim.turns));
    }
  }
  return lines.join('\n');
}

describe('deal loading', () => {
  it('keeps the deal index in step with the deal files (pnpm deals:index)', () => {
    expect(JSON.parse(readFileSync(join(root, 'curriculum/deal_index.json'), 'utf8'))).toEqual(JSON.parse(JSON.stringify(buildDealIndex(full))));
  });

  it('offers the same deals, sizes and vetoes from the cards alone', async () => {
    const { load } = await browser();
    const cards = load.loadCurriculum();
    expect(cards).not.toBe(full);
    expect(allPaths(cards).map((path) => path.where).sort()).toEqual(allPaths(full).map((path) => path.where).sort());
    expect(buildDealCatalog(cards, loadCompetition())).toEqual(buildDealCatalog(full, loadCompetition()));
  });

  it('plays every deal word for word once its own files are in, and asks for nothing else', async () => {
    const { load, deals, room } = await browser();
    for (const path of allPaths(full)) {
      const missing = load.missingDealFiles(path);
      for (const file of missing) expect(existsSync(join(root, 'curriculum', `${file}.json`)), file).toBe(true);
      expect(missing.length, path.where).toBeLessThanOrEqual(3);
      await deals.loadDeals([path]);
      expect(deals.dealsReady([path]), path.where).toBe(true);
      expect(play(room, load.loadCurriculum(), path) === play({ setUpRoom, chooseMove, currentBeat, roomDone }, full, path), path.where).toBe(true);
    }
  }, 60_000);

  it('never ships the whole curriculum, and holds the budget it won', () => {
    const client = (function walk(dir: string): string[] {
      return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]));
    })(join(root, 'src')).filter((file) => /\.tsx?$/.test(file));
    const whole = client.filter((file) => /curriculum\/full'|from '.*curriculum\/(scenarios|arcs|seat_deals)\//.test(readFileSync(file, 'utf8')));
    // The front door is a server component: it reads every deal at build time and ships none.
    expect(whole.map((file) => file.slice(root.length + 1))).toEqual(['src/app/page.tsx']);
    expect(readFileSync(join(root, 'src/app/page.tsx'), 'utf8')).not.toContain("'use client'");
    expect(budget.jsGzipKb['/room/1/drill-1/']).toBeLessThanOrEqual(350);
  });
});
