import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Onboarding is a balanced, full-visibility choice board from the laptop up (U4). */
const start = readFileSync(join(__dirname, '../../src/app/start/page.tsx'), 'utf8');
const css = readFileSync(join(__dirname, '../../src/app/globals.css'), 'utf8');

describe('onboarding choice board', () => {
  it('uses the board layout, keeps the choice class, and never truncates or hides companies behind +N', () => {
    expect(start).toContain('layout="board"');
    expect(start).toContain('className="choice"');
    expect(start).not.toContain('truncate');
    expect(start).not.toContain('companiesLine');
    expect(start).toContain('aria-label="Your seat"');
    expect(start).toContain('sm:justify-end');
    expect(start).toContain('sm:w-auto');
  });

  it('uses comfortable 3-up (3/5/6) and 2-up (2/4) desktop grids and never squeezes 5 cards into one row', () => {
    expect(css).toContain(".choice-board[data-count='5']");
    expect(css).toContain(".choice-board[data-count='4']");
    expect(css).toContain(".choice-board[data-count='6']");
    expect(css).toContain(".choice-board[data-count='3']");
    expect(css).toContain(".choice-board[data-count='1']");
    expect(css).not.toContain('repeat(5,');
  });

  it('draws every setup symbol in one tile and marks every pick the same way (U10, audit 2026-12-05)', () => {
    // Category glyphs, company marks and industry glyphs share ChoiceTile; selection is ink on every step,
    // never a category tint or a teal tick on one step and a black one on the next.
    expect(start).toContain('<CompanyLogo id={player.id} name={player.name} size="tile" />');
    expect(start.match(/<ChoiceTile>/g)?.length).toBe(4); // categories, companies, industries, and a company's upcoming track (Public Sector)
    expect(start).not.toContain('categoryStyle');
    expect(start).not.toContain('IconTile');
    expect(start).not.toContain('accent');
    expect(start).not.toMatch(/style=\{pressed/);
  });

  it('shows SegmentedProgressBar (no redundant 1-of-3 counter) and puts no buttons before choices (U7)', () => {
    expect(start).toContain('<SegmentedProgressBar');
    expect(start).not.toContain('Setup progress');
    expect(start).not.toContain('of ${STEPS.length}');
    // scripts/phone-check.cjs clicks the first enabled labeled <button> on /start; only choice cards may precede Start my path.
    const topBlock = start.slice(start.indexOf('<SegmentedProgressBar'), start.indexOf('footer={'));
    const bodyBeforeBoard = start.slice(start.indexOf('<div className="flex flex-1 flex-col'), start.indexOf('aria-label="AI categories"'));
    expect(topBlock).not.toContain('<button');
    expect(bodyBeforeBoard).not.toContain('<button');
  });

  it('keeps Step 1 focused on categories only and defers company names to Step 2 (U8)', () => {
    const step1 = start.slice(start.indexOf('aria-label="AI categories"'), start.indexOf('aria-label="Companies"'));
    expect(step1).not.toContain('layerSeats.map');
  });
});
