import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RAMP, TYPE } from '@/lib/tokens';

/**
 * One kit (Round 10, Benney 2026-12-13: "50 different fonts... a streamlined system framework"; docs/flywheel/round-10-synthesis.md).
 * One sans in five roles, the serif only for words a person says, no uppercase kickers, no dead fonts or components.
 */
const ROOT = join(__dirname, '../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const walk = (dir: string): string[] =>
  readdirSync(join(ROOT, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    return statSync(join(ROOT, rel)).isDirectory() ? walk(rel) : /\.(tsx?|css)$/.test(name) ? [rel] : [];
  });
const sources = walk('src').map((path) => ({ path, text: read(path) }));
const RETIRED = ['label', 'micro', 'chip', 'thought', 'nudge', 'item', 'lede', 'quote', 'figure', 'button'];

describe('one kit: type', () => {
  it('keeps five ramp roles plus the stat, the spoken line and the brand sizes', () => {
    expect(Object.keys(TYPE).sort()).toEqual(['body', 'display', 'heading', 'small', 'stage', 'stat', 'title', 'wordmark']);
    expect([...RAMP]).toEqual(['display', 'title', 'heading', 'body', 'small']);
    expect(TYPE.body.min).toBe(TYPE.body.max);
  });

  it('uses no retired role, as a class or a size', () => {
    const pattern = new RegExp(`(^|[^\\w.-])(t|text)-(${RETIRED.join('|')})(?![\\w-])`);
    const bad = sources.filter(({ text }) => pattern.test(text)).map(({ path, text }) => `${path}: ${text.match(pattern)![0].trim()}`);
    expect(bad).toEqual([]);
  });

  it('sets no uppercase anywhere: a section names itself in sentence case or not at all', () => {
    const bad = sources.filter(({ text }) => /\buppercase\b|text-transform:\s*uppercase/.test(text.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\}/g, ''))).map(({ path }) => path);
    expect(bad).toEqual([]);
  });

  it('keeps the serif for words a person says and the meeting title card', () => {
    const serif = /font-serif|t-stage/;
    const users = sources.filter(({ path, text }) => path.endsWith('.tsx') && serif.test(text.replace(/\/\*[\s\S]*?\*\//g, ''))).map(({ path }) => path).sort();
    expect(users).toEqual(['src/components/home/hero-sandbox.tsx', 'src/components/reveal/thinking-bubble.tsx', 'src/components/room-session.tsx']);
    const room = read('src/components/room-session.tsx');
    const card = room.slice(room.indexOf('function MeetingTitleCard'));
    const cardEnd = card.indexOf('\n}\n');
    const outside = room.replace(card.slice(0, cardEnd), '');
    expect(outside).not.toMatch(/font-serif|t-stage/);
  });

  it('loads one self-hosted sans and one self-hosted serif, nothing dead and nothing remote', () => {
    const layout = read('src/app/layout.tsx');
    expect(layout).toContain("@fontsource-variable/geist");
    expect(layout).toContain('@fontsource/instrument-serif');
    expect(layout).not.toMatch(/bricolage|newsreader|fonts\.googleapis|fonts\.gstatic/i);
    expect(read('package.json')).not.toMatch(/bricolage/i);
    expect(read('tailwind.config.ts')).not.toMatch(/Newsreader|Bricolage/);
  });
});

describe('one kit: components', () => {
  it('carries no dead components', () => {
    for (const gone of ['src/components/skills/seller-dossier-hero.tsx', 'src/components/skills/skill-medallion-grid.tsx', 'src/components/trophy/mastery-radar.tsx']) expect(existsSync(join(ROOT, gone)), gone).toBe(false);
    const ui = read('src/components/ui.tsx');
    for (const name of ['DealAwardPlaque', 'PresidentsClubVault', 'PrimaryInkButton', 'ListGroup']) expect(ui, name).not.toContain(`function ${name}`);
  });

  it('keeps the wordmark below the page title in the app header', () => {
    const shell = read('src/components/app-shell.tsx');
    expect(shell).not.toContain('t-brand');
    expect(shell).toContain('<BrandMark compact />');
  });
});
