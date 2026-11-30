import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { COLOR } from '@/lib/tokens';
import { describe, expect, it } from 'vitest';
import { MARK_ARROW, MARK_BARS, MARK_STOPS } from '@/components/logo';

/**
 * Benney (2026-11-30): the Deal Master logo is "Quota" (two ink bars, a third breaking out as an arrow in
 * the action gradient), with pixel-by-pixel brand alignment, and it goes into the system design for every
 * future change. See docs/brand.md.
 */
const root = join(__dirname, '../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith('.tsx') ? [path] : [];
  });
}

describe('brand mark', () => {
  it('keeps three bars: two ink, one gradient arrow', () => {
    expect(MARK_BARS.match(/M/g)).toHaveLength(2);
    expect(MARK_ARROW.match(/M/g)).toHaveLength(1);
  });

  it('puts every straight edge on the 4-unit grid, so edges land on whole pixels at 16, 32 and 48px', () => {
    // Bar edges are multiples of 4; the only other values are where a 2-unit top-corner radius starts or ends.
    expect(MARK_BARS.match(/A2 2 0 0 1/g)).toHaveLength(4);
    const coords = (MARK_BARS + ' ' + MARK_ARROW)
      .replace(/A2 2 0 0 1/g, '')
      .match(/-?\d+(\.\d+)?/g)!
      .map(Number);
    expect(coords.filter((n) => n % 2 !== 0)).toEqual([]);
    expect(MARK_ARROW.match(/\d+/g)!.map(Number).filter((n) => n % 4 !== 0)).toEqual([]);
    expect(Math.min(...coords)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...coords)).toBeLessThanOrEqual(64);
  });

  it('uses the exact .btn-lit gradient and the ink token', () => {
    // .btn-lit reads its four stops from the brand tokens; the mark must carry the same four, in order.
    const lit = read('src/app/globals.css').match(/\.btn-lit, [^{]+\{\s*background-image: linear-gradient\(90deg, ([^;]+)\);/)![1];
    expect(lit).toBe(['orange', 'pink', 'violet', 'teal'].map((stop) => `theme('colors.brand.${stop}')`).join(', '));
    expect(MARK_STOPS.map(([, color]) => color)).toEqual([COLOR.brand.orange, COLOR.brand.pink, COLOR.brand.violet, COLOR.brand.teal]);
    expect(read('src/components/logo.tsx')).toContain(COLOR.ink);
  });

  it('ships icon files generated from the same geometry', () => {
    const icon = read('src/app/icon.svg');
    expect(icon).toContain(MARK_BARS);
    expect(icon).toContain(MARK_ARROW);
    expect(icon).toMatch(/prefers-color-scheme: dark/);
    for (const file of ['src/app/favicon.ico', 'src/app/apple-icon.png', 'src/app/opengraph-image.png']) {
      expect(statSync(join(root, file)).size).toBeGreaterThan(0);
    }
    expect(read('public/brand/mark.svg')).toContain(MARK_ARROW);
  });

  it('renders the mark only through <Mark>, at a pixel-aligned size, never a redrawn copy', () => {
    const sources = files(join(root, 'src')).filter((path) => !path.endsWith('components/logo.tsx'));
    const copies = sources.filter((path) => readFileSync(path, 'utf8').includes(MARK_ARROW));
    expect(copies).toEqual([]);
    const sizes = sources.flatMap((path) =>
      [...readFileSync(path, 'utf8').matchAll(/<Mark className="([^"]*)"/g)].map((m) => `${path}: ${m[1]}`)
    );
    expect(sizes.length).toBeGreaterThan(0);
    // 16, 32, 48 or 64px: h-4, h-8, h-12, h-16.
    expect(sizes.filter((s) => !/\bh-(4|8|12|16) w-\1\b/.test(s))).toEqual([]);
  });
});
