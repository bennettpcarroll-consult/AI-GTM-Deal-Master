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
});
