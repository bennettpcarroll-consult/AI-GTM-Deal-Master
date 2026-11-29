import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Benney (2026-11-29): one clear descending hierarchy with no jarring mix of sizes or colours.
 * Components use the type roles in globals.css, never ad hoc font sizes, and violet is a pillar
 * identity colour, never a UI accent for selection, navigation or progress.
 */
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith('.tsx') ? [path] : [];
  });
}

const sources = files(join(__dirname, '../../src')).map((path) => ({ path, text: readFileSync(path, 'utf8') }));

describe('design system', () => {
  it('sets every font size through a type role, never an ad hoc text-[Npx]', () => {
    const offenders = sources.flatMap(({ path, text }) => (text.match(/\btext-\[\d+px\]/g) ?? []).map((hit) => `${path}: ${hit}`));
    expect(offenders).toEqual([]);
  });

  it('keeps people violet out of navigation, selection and progress', () => {
    const shell = sources.find(({ path }) => path.endsWith('app-shell.tsx'))!.text;
    expect(shell).not.toMatch(/text-people-ink/);
    const ui = sources.find(({ path }) => path.endsWith('components/ui.tsx'))!.text;
    expect(ui).not.toMatch(/#c77dff|people-soft|people-ink/i);
  });
});
