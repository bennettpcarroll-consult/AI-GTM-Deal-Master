import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { trajectoryId } from '../../src/lib/composer';
import { CASE_VERTICAL_IDS, VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { allPaths } from '../../src/lib/paths';
import { DEFAULT_ROOM, resolveRoomStage, ROOM_IDS, ROOM_STAGES, SCENE_BACKDROPS, seatAnchor, SHARED_LAYERS, stableHash } from '../../src/lib/room-stages';

/**
 * The boardroom stage (2026-12-20). Pilot #1 painted one room; Benney then asked for a multi-room registry: one shared
 * tabletop, one static daylight background per room (no mood passes), every meeting of a deal in the same room, and
 * distinct deals spread across rooms by a stable hash of the deal id. Images are built by scripts/build-room-assets.mjs.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const kb = (file: string) => statSync(join(ROOT, 'public', file)).size / 1024;
const curriculum = loadCurriculum();

describe('boardroom stage, multi-room registry', () => {
  it('ships every registered room at 1920 and 960, the desktop background inside 160 KB, and nothing unregistered', () => {
    for (const id of ROOM_IDS) {
      const { background } = ROOM_STAGES[id];
      for (const file of [background.desktop, background.mobile]) expect(existsSync(join(ROOT, 'public', file)), file).toBe(true);
      expect(kb(background.desktop), id).toBeLessThanOrEqual(160);
    }
    for (const image of [SHARED_LAYERS.tableForeground, ...Object.values(SHARED_LAYERS.props)]) {
      for (const file of [image.desktop, image.mobile]) expect(existsSync(join(ROOT, 'public', file)), file).toBe(true);
    }
    const built = readdirSync(join(ROOT, 'public/rooms')).filter((dir) => !dir.startsWith('_'));
    expect(built.sort()).toEqual([...ROOM_IDS].sort());
    // The masters stay out of the repo and the site; the retired layered room is gone.
    for (const dir of readdirSync(join(ROOT, 'public/rooms'))) expect(existsSync(join(ROOT, 'public/rooms', dir, 'raw')), dir).toBe(false);
    expect(existsSync(join(ROOT, 'public/rooms/fsi-glass-boardroom'))).toBe(false);
    expect(existsSync(join(ROOT, 'scripts/build-room-assets.mjs'))).toBe(true);
  });

  it('keeps a deal in one room for every meeting, on every path', () => {
    for (const { clusterId, verticalId, seatId } of allPaths(curriculum)) {
      const dealId = trajectoryId(clusterId, verticalId, seatId);
      // The resolver reads only the deal and its industry, so meetings 1 to 4 and the close cannot differ.
      const rooms = [1, 2, 3, 4, 5].map(() => resolveRoomStage({ dealId, verticalId }).id);
      expect(new Set(rooms).size, dealId).toBe(1);
    }
    expect(read('src/lib/room-stages.ts')).not.toContain('Math.random');
    expect(stableHash('fm__banking_fsi')).toBe(stableHash('fm__banking_fsi'));
  });

  it('varies rooms across deals: best fit for the industry, every room used, an industry with two rooms uses both', () => {
    const byVertical = new Map<string, Set<string>>();
    for (const { clusterId, verticalId, seatId } of allPaths(curriculum)) {
      const id = resolveRoomStage({ dealId: trajectoryId(clusterId, verticalId, seatId), verticalId }).id;
      byVertical.set(verticalId, (byVertical.get(verticalId) ?? new Set()).add(id));
    }
    const used = new Set([...byVertical.values()].flatMap((rooms) => [...rooms]));
    expect([...used].sort()).toEqual([...ROOM_IDS].sort());
    for (const vertical of VERTICAL_IDS) expect(byVertical.get(vertical)?.size ?? 0, vertical).toBeGreaterThanOrEqual(2);
    // Best fit leads: the industry's own room is among the ones it plays.
    expect(byVertical.get('banking_fsi')?.has('fsi-harbor-boardroom')).toBe(true);
    expect(byVertical.get('consumer_brands')?.has('retail-brand-atelier')).toBe(true);
    expect(byVertical.get('healthcare')?.has('health-clinical-briefing')).toBe(true);
    expect(byVertical.get('software_tech')?.has('tech-architecture-lab')).toBe(true);
    // Every case industry resolves to a registered room; an unknown one falls back to the harbour boardroom.
    for (const vertical of CASE_VERTICAL_IDS) expect(ROOM_IDS).toContain(resolveRoomStage({ dealId: 'case', verticalId: vertical }).id);
    expect(ROOM_IDS).toContain(DEFAULT_ROOM);
  });

  it('stands the seats above the line, between the room and the tabletop, and draws one static room', () => {
    for (const id of ROOM_IDS) {
      const stage = ROOM_STAGES[id];
      for (const five of [false, true]) {
        const far = (['topLeft', 'topCenter', 'topRight'] as const).map((slot) => seatAnchor(stage, slot, five));
        for (const { x, y } of [...far, seatAnchor(stage, 'left', five), seatAnchor(stage, 'right', five)]) {
          expect(x).toBeGreaterThan(0);
          expect(x).toBeLessThan(100);
          expect(y, id).toBeLessThan(stage.quoteSafeZone.top);
        }
        expect(seatAnchor(stage, 'left', five).x).toBeLessThan(far[0].x - 10);
        expect(seatAnchor(stage, 'right', five).x).toBeGreaterThan(far[2].x + 10);
        if (five) {
          expect(far[1].x - far[0].x).toBeGreaterThanOrEqual(15);
          expect(far[2].x - far[1].x).toBeGreaterThanOrEqual(15);
        }
      }
    }
    const css = read('src/app/globals.css');
    expect(css).toMatch(/\.room-art-seats \{\s*z-index: 20;/);
    expect(css).toMatch(/\.room-art-front \{\s*z-index: 30;/);
    expect(css).toMatch(/\.painted-room-line \{[^}]*z-index: 40;/);
    const stageFile = read('src/components/reveal/boardroom-stage.tsx');
    expect(stageFile).toContain('aria-hidden="true"');
    for (const retired of ['mood', 'exterior', 'transition-opacity']) expect(stageFile).not.toContain(retired);
    const wide = read('src/components/reveal/wide-table-stage.tsx');
    expect(wide).toContain('<BoardroomStage');
    expect(wide).toContain('topCenter: renderSeat(topSeats[1], 2)');
  });

  it('resolves the room from the deal and loads it with the tabletop during the huddle', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain('const paintedStage = resolveRoomStage({ dealId: trajectory.id, verticalId: vertical.id });');
    expect(room).toContain('const huddleStage = resolveRoomStage({ dealId: trajectory.id, verticalId: vertical.id });');
    expect(room).toMatch(/for \(const image of \[huddleStage\.background, SHARED_LAYERS\.tableForeground\]\)/);
    expect(room).not.toContain('roomMood');
  });
});

/**
 * One place from the deal to the room (2026-12-20, Benney's backdrop spec): Deal Center and the huddle stand in the
 * same ink-and-wash world as the room. The scene is decorative and fixed behind the content; cards over it are folio
 * (near-solid paper, a light blur) so text keeps its contrast (scoped in CSS to the scene root); the veto holder has a face; the active meeting shows its room.
 */
describe('scene backdrops, Deal Center and the huddle', () => {
  it('ships each scene at 1920 and 960, the desktop file within 140 KB', () => {
    for (const image of Object.values(SCENE_BACKDROPS)) {
      expect(existsSync(join(ROOT, 'public', image.desktop)), image.desktop).toBe(true);
      expect(existsSync(join(ROOT, 'public', image.mobile)), image.mobile).toBe(true);
      expect(kb(image.desktop), image.desktop).toBeLessThanOrEqual(140);
    }
    expect(read('scripts/build-room-assets.mjs')).toMatch(/name: 'bg-huddle', trim: 0\.04/);
  });

  it('keeps the scene behind the page: fixed, inert, hidden from screen readers, veiled in ivory', () => {
    const backdrop = read('src/components/scene-backdrop.tsx');
    for (const rule of ['pointer-events-none', 'select-none', 'fixed inset-0 -z-10', 'aria-hidden="true"', 'alt=""', 'opacity-55', 'opacity-50']) {
      expect(backdrop).toContain(rule);
    }
    expect(backdrop).toContain('from-deep/15 via-deep/50 to-deep/80');
    expect(backdrop).toContain('scene-veil-radial');
    const css = read('src/app/globals.css');
    expect(css).toMatch(/\.scene-veil-radial \{\s*background-image: radial-gradient\(/);
    expect(css).toMatch(/\.scene \.rounded-card\.bg-paper,\s*\.scene \.lit-set \{[^}]*theme\('colors\.paper \/ 92%'\)/);
    expect(read('src/components/app-shell.tsx')).toContain("backdrop ? 'scene relative isolate bg-deep'");
    expect(css).toMatch(/\.scene > \.min-h-dvh \{\s*background-color: transparent;/);
  });

  it('wires Deal Center and the huddle to their scenes, cards over them as folio', () => {
    const page = read('src/app/path/page.tsx');
    expect(page).toContain('backdrop="dealCenter"');
    expect(page).toContain('data-room-thumb=""');
    expect(page).toContain('resolveRoomStage({ dealId: trajectory.id, verticalId: trajectory.verticalId }).background.mobile');
    const card = read('src/components/deal-card.tsx');
    expect(card).toContain('<RolePortrait assignment={tagFace} size="md"');
    expect(read('src/components/room-session.tsx')).toMatch(/<div className="scene relative isolate bg-deep">\s*<SceneBackdrop scene="huddle" \/>\s*<FocusScreen/);
    expect(read('src/components/reveal/huddle.tsx')).toContain('className="lit-set ');
  });
});

/**
 * The studio around the deal (2026-12-20, Benney's second backdrop spec): Skills and Settings take the same scene
 * pattern, so all three tabs share one identity. Skills marks what the live deal needs with a forest rule (violet until the 2026-12-21 audit);
 * Settings previews each path's room and tints Hostile Board in the veto's crimson.
 */
describe('scene backdrops, Skills and Settings', () => {
  it('mounts each tab on its scene with the shared pattern', () => {
    expect(Object.keys(SCENE_BACKDROPS)).toEqual(['dealCenter', 'huddle', 'skills', 'start', 'settings']);
    expect(read('src/app/skills/page.tsx')).toContain('backdrop="skills"');
    expect(read('src/app/settings/page.tsx')).toContain('backdrop="settings"');
  });

  it('marks deal-linked prep with the forest rule on Skills (violet until 2026-12-21)', () => {
    const skills = read('src/app/skills/page.tsx');
    expect(skills).toContain("data-deal-linked={upNextLabel || module.inDeal ? '' : undefined}");
    expect(skills.match(/border-l-2[^']*border-l-forest\b/g)?.length ?? 0).toBe(2);
  });

  it('previews each path\'s room and tints Hostile Board as a veto on Settings', () => {
    const settings = read('src/app/settings/page.tsx');
    expect(settings).toContain('resolveRoomStage({ dealId: trajectory.id, verticalId: trajectory.verticalId }).background.mobile');
    expect(settings).toContain('data-path-room=""');
    expect(settings).toContain("data-veto={mode === 'hostile_board' ? '' : undefined}");
    expect(read('src/app/globals.css')).toMatch(/\.segmented-item\[data-veto\]\[aria-current='page'\] \{ @apply bg-leak-soft text-leak-ink/);
  });
});
