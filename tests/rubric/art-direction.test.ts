import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLOR, SHADOW } from '../../src/lib/tokens';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

describe('art direction: ink and lamplight (docs/art-direction.md)', () => {
  const stage = read('src/components/reveal/wide-table-stage.tsx');
  const backdrop = read('src/components/reveal/room-backdrop.tsx');
  const presences = read('src/components/reveal/presences.tsx');
  const css = read('src/app/globals.css');

  it('lights the room with one warm key light from the tokens, never a new accent', () => {
    expect(COLOR.lamp).toBeTruthy();
    expect(SHADOW.lit).toContain(COLOR.lamp);
    expect(css).toMatch(/\.wide-table-stage \{[^}]*radial-gradient\([^)]*colors\.lamp/);
    // The speaker wears an ink edge, not the lit glow (2026-12-15, Benney): colour on the table is kept for stance.
    expect(css).toMatch(/\.seat-card-active \{[^}]*colors\.tableInkBorder/);
    expect(css).not.toMatch(/\.seat-card-active \{[^}]*dm-surface-lit/);
  });

  it('draws a place: a static backdrop behind the seats and a table with an edge and grain, its top clear for the line', () => {
    expect(stage).toContain('<RoomBackdrop />');
    expect(backdrop).toContain('data-room-backdrop');
    expect(backdrop).toContain('aria-hidden="true"');
    expect(backdrop).not.toMatch(/animate-|data-attn|<animate/);
    for (const part of ['TABLE_TOP', 'TABLE_EDGE', 'TABLE_GRAIN', 'table-speaker-light']) expect(stage).toContain(part);
    // No papers under the words (2026-12-15, Benney): the line owns the tabletop.
    expect(stage).not.toContain('<TableProps');
  });

  it('dims the scene detail on a beat, never the wood or the light', () => {
    expect(stage).not.toMatch(/<svg\s+data-attn=\{sceneAttn\}/);
    expect(stage).toMatch(/<g data-attn=\{sceneAttn\}>/);
  });

  it('puts faces first: a large speaker portrait and portraits on the phone strip', () => {
    expect(stage).toContain('size="xl"');
    expect(presences).toContain('<RolePortrait');
  });

  it('opens each meeting on the table, at your pace, and ends it with the room in its final light', () => {
    const room = read('src/components/room-session.tsx');
    // The timed title card is retired (2026-12-15, Benney: it left on a clock before it could be read). What it said
    // stands as one opening line above the first buyer line until the first move.
    expect(room).not.toContain('MeetingTitleCard');
    expect(room).not.toContain('data-title-card');
    expect(css).not.toContain('.meeting-title-card');
    expect(room).toContain('data-opening-line=""');
    expect(room).toMatch(/const openingLine = !isBoss && room\.picks\.length === 0 && !reaction/);
    expect(room).toContain('debrief-plate');
    expect(css).toMatch(/\.debrief-plate\[data-light='warm'\]/);
  });

  it('carries the same art through the journey (wave C)', () => {
    const path = read('src/app/path/page.tsx');
    const brief = read('src/app/brief/page.tsx');
    const strip = read('src/components/reveal/table-strip.tsx');
    expect(path).toContain('path-node-lit');
    expect(path).toContain('path-route');
    expect(brief).toContain('paper-note');
    expect(strip).toMatch(/size=\{preview \? 'xl'/);
    expect(css).toMatch(/\.path-node-lit \{[^}]*colors\.lamp/);
  });
});
