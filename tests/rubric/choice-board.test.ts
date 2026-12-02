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

  it('keeps the neutral company mark on Step 2 and distinct category colours on Step 1 (U10)', () => {
    expect(start).toContain('<CompanyLogo id={player.id} name={player.name} />');
    expect(start).toContain('categoryStyle(item.stack_order)');
  });

  it('shows only the 3 step capsules in StepBar (no redundant progress bar or 1-of-3 counter) and puts no buttons before choices (U7)', () => {
    expect(start).toContain('aria-label="Setup steps"');
    expect(start).not.toContain('Setup progress');
    expect(start).not.toContain('of ${STEPS.length}');
    // scripts/phone-check.cjs clicks the first enabled labeled <button> on /start; only choice cards may precede Start my path.
    const topBlock = start.slice(start.indexOf('<StepBar'), start.indexOf('footer={'));
    const bodyBeforeBoard = start.slice(start.indexOf('<div className="flex flex-1 flex-col'), start.indexOf('className="choice-board'));
    expect(topBlock).not.toContain('<button');
    expect(bodyBeforeBoard).not.toContain('<button');
  });

  it('keeps Step 1 focused on categories only and defers company names to Step 2 (U8)', () => {
    const step1 = start.slice(start.indexOf('aria-label="AI categories"'), start.indexOf('aria-label="Companies"'));
    expect(step1).not.toContain('layerSeats.map');
    expect(step1).toContain('{layerSeats.length} companies');
  });
});
