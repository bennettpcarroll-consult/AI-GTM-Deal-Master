import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PORTRAIT_MANIFEST as CANONICAL_PORTRAITS } from '@/data/cast/cast-registry';
import { assignRoomArchetypes, castLookup } from '@/lib/role-archetypes';
import { enterAdvances } from '@/lib/reveal';
import { publicAsset } from '@/lib/logos';
import { RADIUS } from '@/lib/tokens';
import { BRAND_NAME } from '@/components/logo';
import { roomSource } from '../helpers/room';

/**
 * Outside UX/UI audit, 2026-12-05 (docs/qa/2026-12-05-ux-ui-audit.md). Each block guards one verified finding so the
 * class of bug cannot come back on any screen or path.
 */
const root = join(__dirname, '../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
function tsx(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    return statSync(join(root, path)).isDirectory() ? tsx(path) : path.endsWith('.tsx') ? [path] : [];
  });
}
const sources = tsx('src').map((path) => ({ path, text: read(path) }));
const room = roomSource();

describe('P0: one cast from room to debrief', () => {
  it('names every buyer in the debrief from the room table, never from a separate name hash', () => {
    expect(room).not.toContain('firstNameForRole');
    expect(room).toContain('castLookup(');
    expect(room).toMatch(/castLookup\(\s*committeeSeats\(scene, personas/);
    expect(room).toContain('nameOf(wonTurn.speakerRole)');
    expect(read('src/components/reveal/table-strip.tsx')).toContain('assignRoomArchetypes(seats, accountSeed)');
  });

  it('finds the same person by bare role or by "Name, Role", as the room strip does', () => {
    const seats = ['Chief Data Officer', 'Head of Financial Crime Technology', 'Data Governance Lead', 'Enterprise Architect'].map((role) => ({ key: role, name: role, role: '' }));
    const seed = 'data_context__banking_fsi';
    const table = assignRoomArchetypes(seats, seed);
    const lookup = castLookup(seats, seed);
    for (const seat of seats) {
      expect(lookup(seat.key)?.firstName).toBe(table[seat.key]!.firstName);
      expect(lookup(seat.key)?.src).toBe(table[seat.key]!.src);
    }
    const arc = [{ key: 'Dana Reyes, CFO', name: 'Dana Reyes', role: 'CFO' }];
    expect(castLookup(arc, seed)('Dana Reyes, CFO')?.firstName).toBe(assignRoomArchetypes(arc, seed)['Dana Reyes, CFO']!.firstName);
    expect(castLookup(arc, seed)('Someone else')).toBeUndefined();
  });
});

describe('P0: the deal ledger never shows ghost text', () => {
  it('lands the docking quote at zero opacity, on the pill edge, so nothing lingers over a row', () => {
    expect(room).toContain('opacity: landed ? 0 : 1');
    expect(room).not.toContain('opacity: landed ? 0.2');
  });
});

describe('P0: portraits always render', () => {
  it('serves every portrait through the base path and covers errors that fire before hydration', () => {
    const portrait = read('src/components/reveal/role-portrait.tsx');
    expect(portrait).toContain('publicAsset(');
    expect(portrait).toContain('naturalWidth === 0');
    expect(portrait).not.toMatch(/initials|toUpperCase/);
    expect(publicAsset('/avatars/cast-01.webp', '/AI-GTM-Deal-Master')).toBe('/AI-GTM-Deal-Master/avatars/cast-01.webp');
  });

  it('ships a file for every portrait in the cast', () => {
    const missing = CANONICAL_PORTRAITS.map((portrait) => portrait.src).filter((src) => !existsSync(join(root, 'public', src)));
    expect(missing).toEqual([]);
  });
});

describe('P0: "Press Enter" always advances', () => {
  it('advances from a disclosure the pointer clicked, and keeps Enter for one reached by keyboard', () => {
    const summary = {};
    expect(enterAdvances(summary, summary)).toBe(true);
    expect(enterAdvances(summary, null)).toBe(false);
    expect(enterAdvances(summary, {})).toBe(false);
    expect(room).toContain('enterAdvances(disclosure, pointerFocus.current)');
    expect(room).not.toContain("target.tagName === 'SUMMARY'");
  });
});

describe('P1: one primary action style', () => {
  it('draws every primary action through .btn-primary / .btn-ink-cta and secondary through .btn-quiet, never ad-hoc bg-ink hover:bg-charcoal', () => {
    const bad = sources.filter(({ text }) => /bg-ink[^"'`]*hover:bg-charcoal|hover:bg-charcoal[^"'`]*bg-ink/.test(text)).map(({ path }) => path);
    expect(bad).toEqual([]);
  });

  it('says "Add path" once on Settings', () => {
    expect(read('src/app/settings/page.tsx').match(/Add path/g)).toHaveLength(1);
  });
});

describe('P1: one selection grammar and one icon tile in setup', () => {
  it('marks selection in ink and never tints a pick with a category colour', () => {
    const start = read('src/app/start/page.tsx');
    expect(start).not.toContain('categoryStyle');
    expect(start).not.toMatch(/style=\{pressed/);
    expect(start.match(/<ChoiceTile>/g)?.length).toBe(4); // plus the upcoming-track tile (Public Sector), same tile
    // One selectable card primitive (.choice) on all three steps.
    expect(start.match(/className=(?:"choice"|\{`choice )/g)?.length).toBe(3); // industries add an order class (tailored first)
    expect(read('src/app/globals.css')).toContain(".choice[aria-pressed='true'] { @apply border-ink bg-paper; }");
  });

  it('never falls back to a letter monogram for a rival', () => {
    const ui = read('src/components/ui.tsx');
    const badge = ui.slice(ui.indexOf('export function VendorBadge'), ui.indexOf('type StatusPillVariant'));
    expect(badge).not.toMatch(/toUpperCase|fallbackInitial/);
  });

  it('gives no two invoice lines the same icon', () => {
    const lesson = read('src/components/market-lesson.tsx');
    const invoice = lesson.slice(lesson.indexOf('What shows up on the invoice'), lesson.indexOf('</ul>', lesson.indexOf('What shows up on the invoice')));
    expect(invoice).not.toContain('<Receipt');
  });
});

describe('P1: inputs are fields, not pills', () => {
  it('rounds text and search fields with the field radius', () => {
    expect(RADIUS.field).toBe('8px');
    for (const { path, text } of sources) {
      for (const match of text.matchAll(/<input\b[^>]*type="(?:text|search|email)"[^>]*>/gs)) {
        expect(match[0], path).not.toMatch(/rounded-(?:full|panel|card|bubble)/);
      }
    }
    expect(read('src/app/settings/page.tsx').match(/rounded-field/g)?.length).toBe(2);
    // Round 13 (T6): /signals folded into the competition modules (each rival's newest field signal), so it only forwards.
    expect(read('src/app/signals/page.tsx')).toContain("router.replace('/skills')");
  });
});

describe('P1: one focus shell', () => {
  it('shows setup progress at every width and pins the briefing action rail', () => {
    const start = read('src/app/start/page.tsx');
    expect(start).toContain('<div className="flow-progress">');
    expect(start).not.toContain('max-w-progress');
    expect(read('src/app/briefing/page.tsx')).toMatch(/layout="board"\s+pinFooter/);
    expect(read('src/components/ui.tsx')).toContain('pinFooter');
  });

  it('frames the speaking seat once: its card border, not a second ring on the face', () => {
    const strip = read('src/components/reveal/table-strip.tsx');
    expect(strip).not.toContain("'ring-2 ring-ink'");
  });
});

describe('P1: one brand wordmark and one name per layer', () => {
  it('writes the product name one way, through BrandMark', () => {
    expect(BRAND_NAME).toBe('Deal Master');
    const bad = sources.filter(({ text }) => />\s*DealMaster\s*</.test(text)).map(({ path }) => path);
    expect(bad).toEqual([]);
    expect(read('src/app/page.tsx')).toContain('<BrandMark />');
    // Round 10 (A-007): inside the app the lockup is compact, so the name sits below the page title.
    expect(read('src/components/app-shell.tsx')).toContain('<BrandMark compact />');
  });

  it('never renames a layer on the landing page', () => {
    expect(read('src/app/page.tsx')).not.toMatch(/'Compute & Cloud'/);
  });
});
