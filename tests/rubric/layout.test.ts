import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RAMP, SCREENS, TYPE, WIDTH } from '@/lib/tokens';
import { roomSource } from '../helpers/room';

/**
 * The desktop frame (docs/design-system.md §1). The 560 column stays the reading measure.
 * A screen that still uses it at laptop width and above marks that choice with data-measure.
 */
const ROOT = join(__dirname, '../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('layout: frame and measures', () => {
  it('pins the breakpoints the viewport check reads', () => {
    expect(SCREENS).toEqual({ sm: '640px', lg: '1024px', xl: '1280px', wide: '1440px' });
    expect(read('tailwind.config.ts')).toContain('wide: SCREENS.wide');
  });

  it('keeps 560 as the reading measure and adds the stage, the options, the rail and the nav', () => {
    expect(WIDTH.page).toBe('1440px');
    expect(WIDTH.column).toBe('560px');
    expect(WIDTH.stage).toBe('46rem');
    expect(WIDTH.options).toBe('56rem');
    expect(WIDTH.rail).toBe('18rem');
    expect(WIDTH.nav).toBe('15rem');
    expect(WIDTH.progress).toBe('20rem');
  });

  it('adds t-stage for the spotlight line only, capped, and under the 40% growth rule', () => {
    expect(TYPE.stage).toEqual({ min: 26, max: 36, leading: '1.15', tracking: '-0.015em' });
    expect(TYPE.stage.max / TYPE.stage.min).toBeLessThanOrEqual(1.4);
    expect(RAMP).not.toContain('stage');
    expect(read('src/app/globals.css')).toContain('.t-stage');
  });

  it('names the room, seat and choice compositions in globals.css', () => {
    const css = read('src/app/globals.css');
    expect(css).toContain('.room-grid');
    expect(css).toContain('.seat-row');
    expect(css).toContain('.choice-board');
    expect(css).not.toMatch(/font-size\s*:/);
  });

  it('does not lock a screen to the viewport height', () => {
    const ui = read('src/components/ui.tsx');
    const shell = read('src/components/app-shell.tsx');
    expect(`${ui}\n${shell}`).not.toMatch(/(?<!min-)h-dvh/);
    expect(ui).toContain("data-layout={layout}");
    expect(ui).toContain('data-measure');
  });

  it('marks a 560 column that is applied at laptop width or above', () => {
    const files = ['src/components/ui.tsx', 'src/components/app-shell.tsx', 'src/app/globals.css'];
    const bad: string[] = [];
    for (const path of files) {
      const text = read(path);
      const tags = text.match(/<[^>]*>/gs) ?? [];
      for (const tag of tags) {
        if (!/(?:lg|xl|wide):max-w-column/.test(tag)) continue;
        if (!tag.includes('data-measure')) bad.push(`${path}: ${tag.slice(0, 180)}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('uses the desktop left nav rail in AppShell and hides the mobile bottom bar on lg+ (U2)', () => {
    const shell = read('src/components/app-shell.tsx');
    const css = read('src/app/globals.css');
    const path = read('src/app/path/page.tsx');
    expect(css).toContain('.hub-grid');
    expect(css).toContain('.path-grid');
    expect(shell).toContain('data-layout="split"');
    expect(shell).toContain('hub-grid');
    expect(shell).toContain('lg:hidden');
    expect(path).toContain('path-grid');
  });

  it('adopts framed desktop layouts across every focused module flow with zero 560px desktop letterbox (U3)', () => {
    expect(WIDTH.sheet).toBe('22rem');
    for (const file of [
      'src/components/question-flow.tsx',
      'src/app/briefing/page.tsx',
      'src/app/concept/[tier]/concept-page.tsx',
      'src/app/recap/[tier]/recap-page.tsx',
      'src/app/reps/page.tsx',
      'src/app/review/page.tsx',
      'src/app/challenge/page.tsx'
    ]) {
      expect(read(file), file).toMatch(/layout="(board|stage)"/);
    }
    const viewport = read('scripts/viewport-check.cjs');
    expect(viewport).toContain("'/path'");
    expect(viewport).toContain("'brief'");
  });

  it('centers and tethers flow progress on a 3-column desktop grid across StepBar and the Deal Room (U5)', () => {
    const css = read('src/app/globals.css');
    const ui = read('src/components/ui.tsx');
    const room = roomSource();
    expect(css).toContain('.flow-bar');
    expect(css).toContain('.flow-progress');
    expect(css).toContain('grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr)');
    expect(ui).toContain('className="flow-bar border-b border-hairline"');
    expect(ui).toContain('className="flow-progress"');
    expect(ui).toContain('const segmented = (max > 0 && max <= 6)');
    expect(room).toContain('className="flow-bar"');
    expect(room).toContain('className="flow-bar-center"');
  });
});
