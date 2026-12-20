import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CASE_VERTICAL_IDS, VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { ROOM_STAGES, roomMood, seatAnchor, stageFor, stageImage } from '../../src/lib/room-stages';

/**
 * The painted boardroom, Pilot #1 (Benney's boardroom PRD, 2026-12-20): one manifest per room, the layers built by
 * scripts/build-room-assets.cjs, the first paint inside 450 KB on desktop, the mood read from the meeting, the seats
 * stood in the painting's chairs. Rolled out to every room the same day (Benney: "roll out the new boardroom across the
 * site so we can test it along the full journey").
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const kb = (file: string) => statSync(join(ROOT, 'public', file)).size / 1024;

describe('painted boardroom', () => {
  const stage = ROOM_STAGES['fsi-glass-boardroom'];
  const layers = [...Object.values(stage.layers.exterior), stage.layers.roomShell, stage.layers.tableForeground, ...Object.values(stage.layers.props)];

  it('ships every layer at 1920 and 960 as WebP, and the desktop first paint stays inside 450 KB', () => {
    for (const layer of layers) for (const width of [1920, 960] as const) expect(existsSync(join(ROOT, 'public', stageImage(stage, layer, width))), `${layer}-${width}`).toBe(true);
    const firstPaint = [stage.layers.exterior.neutral, stage.layers.roomShell, stage.layers.tableForeground].reduce((total, layer) => total + kb(stageImage(stage, layer, 1920)), 0);
    expect(firstPaint).toBeLessThanOrEqual(450);
    // The masters stay out of the repo and the site.
    expect(existsSync(join(ROOT, 'public/rooms/fsi-glass-boardroom/raw'))).toBe(false);
  });

  it('plays every room on the journey: every industry and every case room', () => {
    for (const vertical of [...VERTICAL_IDS, ...CASE_VERTICAL_IDS]) expect(stageFor(vertical).id, vertical).toBe('fsi-glass-boardroom');
    const room = read('src/components/room-session.tsx');
    expect(room).toContain('const paintedStage = stageFor(vertical.id);');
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
    // Five seats: the far side spreads so three cards stand apart (a card is about 13% of the frame at 1440).
    const far = (['topLeft', 'topCenter', 'topRight'] as const).map((slot) => seatAnchor(stage, slot, true).x);
    expect(far[1] - far[0]).toBeGreaterThanOrEqual(15);
    expect(far[2] - far[1]).toBeGreaterThanOrEqual(15);
    expect(seatAnchor(stage, 'left', true).x).toBeLessThan(far[0] - 10);
    expect(seatAnchor(stage, 'right', true).x).toBeGreaterThan(far[2] + 10);
    // Seats (z 10) sit between the room (z 0) and the tabletop (z 20); the line (z 30) is above all of it.
    expect(css).toMatch(/\.room-art-seats \{\s*z-index: 10;/);
    expect(css).toMatch(/\.room-art-front \{\s*z-index: 20;/);
    expect(css).toMatch(/\.painted-room-line \{[^}]*z-index: 30;/);
    // Decorative layers are hidden from screen readers; the mood passes wait for the first paint.
    expect(painted).toContain('aria-hidden="true"');
    expect(painted).toContain("name === 'neutral' || moodsReady");
    const wide = read('src/components/reveal/wide-table-stage.tsx');
    expect(wide).toContain('if (art) {');
    expect(wide).toContain('topCenter: renderSeat(topSeats[1], 2)');
  });

  it('loads the first three layers during the huddle, so Walk in lands on a whole room', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toMatch(/preload\(publicAsset\(stageImage\(huddleStage, layer, 1920\)\)/);
  });
});
