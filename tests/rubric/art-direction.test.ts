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
    expect(css).toMatch(/\.seat-card-active \{[^}]*boxShadow\.lit/);
  });

  it('draws a place: a static backdrop behind the seats and a table with an edge, grain and props', () => {
    expect(stage).toContain('<RoomBackdrop />');
    expect(backdrop).toContain('data-room-backdrop');
    expect(backdrop).toContain('aria-hidden="true"');
    expect(backdrop).not.toMatch(/animate-|data-attn|<animate/);
    for (const part of ['TABLE_TOP', 'TABLE_EDGE', 'TABLE_GRAIN', '<TableProps', 'table-speaker-light']) expect(stage).toContain(part);
  });

  it('dims the scene detail on a beat, never the wood or the light', () => {
    expect(stage).not.toMatch(/<svg\s+data-attn=\{sceneAttn\}/);
    expect(stage).toMatch(/<g data-attn=\{sceneAttn\}>/);
  });

  it('puts faces first: a large speaker portrait and portraits on the phone strip', () => {
    expect(stage).toContain('size="xl"');
    expect(presences).toContain('<RolePortrait');
  });

  it('opens each meeting on a title card and ends it with the room in its final light (wave B)', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain('function MeetingTitleCard');
    expect(room).toContain('MOTION.beat.titleCard');
    expect(room).toMatch(/data-title-card=""[\s\S]{0,40}aria-hidden="true"/);
    expect(room).toMatch(/meeting-title-card pointer-events-none/);
    expect(room).toMatch(/if \(phase !== 'room' \|\| titleShown\.current \|\| reduced\) return;/);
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
