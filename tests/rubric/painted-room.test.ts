import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { ROOM_STAGES, roomMood, stageFor, stageImage } from '../../src/lib/room-stages';

/**
 * The painted boardroom, Pilot #1 (Benney's boardroom PRD, 2026-12-20): one manifest per room, the layers built by
 * scripts/build-room-assets.cjs, the first paint inside 450 KB on desktop, the mood read from the meeting, the seats
 * stood in the painting's four chairs, and every other room on the drawn stage.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const kb = (file: string) => statSync(join(ROOT, 'public', file)).size / 1024;

describe('painted boardroom, pilot 1', () => {
  const stage = ROOM_STAGES['fsi-glass-boardroom'];
  const layers = [...Object.values(stage.layers.exterior), stage.layers.roomShell, stage.layers.tableForeground, ...Object.values(stage.layers.props)];

  it('ships every layer at 1920 and 960 as WebP, and the desktop first paint stays inside 450 KB', () => {
    for (const layer of layers) for (const width of [1920, 960] as const) expect(existsSync(join(ROOT, 'public', stageImage(stage, layer, width))), `${layer}-${width}`).toBe(true);
    const firstPaint = [stage.layers.exterior.neutral, stage.layers.roomShell, stage.layers.tableForeground].reduce((total, layer) => total + kb(stageImage(stage, layer, 1920)), 0);
    expect(firstPaint).toBeLessThanOrEqual(450);
    // The masters stay out of the repo and the site.
    expect(existsSync(join(ROOT, 'public/rooms/fsi-glass-boardroom/raw'))).toBe(false);
  });

  it('plays only the banking room with four seats; five seats and every other industry keep the drawn stage', () => {
    expect(stageFor('banking_fsi', 4)?.id).toBe('fsi-glass-boardroom');
    expect(stageFor('banking_fsi', 5)).toBeNull();
    for (const vertical of VERTICAL_IDS.filter((id) => id !== 'banking_fsi')) expect(stageFor(vertical, 4), vertical).toBeNull();
  });

  it('reads the mood from the meeting: approved on every win condition, guarded on a cold seat or a signal at risk', () => {
    expect(roomMood({ statuses: ['verified', 'verified'], coldSeats: 0 })).toBe('approved');
    expect(roomMood({ statuses: ['verified', 'at_risk'], coldSeats: 0 })).toBe('guarded');
    expect(roomMood({ statuses: ['pending', 'opened'], coldSeats: 1 })).toBe('guarded');
    expect(roomMood({ statuses: ['pending', 'opened'], coldSeats: 0 })).toBe('neutral');
    const room = read('src/components/room-session.tsx');
    expect(room).toContain('roomMood({ statuses: roomSignals.map((signal) => signalStatuses[signal]), coldSeats: shownRoom.cold?.length ?? 0 })');
  });

  it('stands the four seats in the chairs, lays the tabletop in front of them, and keeps the line on top', () => {
    const painted = read('src/components/reveal/painted-room.tsx');
    const css = read('src/app/globals.css');
    for (const slot of ['left', 'topLeft', 'topRight', 'right'] as const) {
      const { x, y } = stage.seatAnchors[slot];
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThan(50);
      expect(y).toBeLessThan(70);
    }
    expect(stage.seatAnchors.topLeft.x).toBeLessThan(stage.seatAnchors.topRight.x);
    // Seats (z 10) sit between the room (z 0) and the tabletop (z 20); the line (z 30) is above all of it.
    expect(css).toMatch(/\.room-art-seats \{\s*z-index: 10;/);
    expect(css).toMatch(/\.room-art-front \{\s*z-index: 20;/);
    expect(css).toMatch(/\.painted-room-line \{[^}]*z-index: 30;/);
    // Decorative layers are hidden from screen readers; the mood passes wait for the first paint.
    expect(painted).toContain('aria-hidden="true"');
    expect(painted).toContain("name === 'neutral' || moodsReady");
    expect(read('src/components/reveal/wide-table-stage.tsx')).toContain('if (art && !isFiveSeatArc)');
  });

  it('loads the first three layers during the huddle, so Walk in lands on a whole room', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toMatch(/preload\(publicAsset\(stageImage\(huddleStage, layer, 1920\)\)/);
  });
});
