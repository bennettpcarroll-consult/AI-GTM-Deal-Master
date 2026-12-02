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

  it('keeps the neutral company mark the logo story owns', () => {
    expect(start).toContain('<CompanyLogo id={player.id} name={player.name} />');
    expect(start).not.toContain('LAYER_STYLE');
  });

  it('tethers setup progress in StepBar and puts no extra labeled buttons before the choice board (U5)', () => {
    expect(start).toContain('caption={`Step ${index + 1} of ${STEPS.length}`}');
    expect(start).toContain('detail={STEP_LABELS[step]}');
    // scripts/phone-check.cjs clicks the first enabled labeled <button> on /start; only choice cards may precede Start my path.
    const beforeBoard = start.slice(start.indexOf('<div className="flex flex-1 flex-col'), start.indexOf('className="choice-board'));
    expect(beforeBoard).not.toContain('<button');
  });
});
