import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Onboarding is a choice board from the laptop up (the living table, L3). */
const start = readFileSync(join(__dirname, '../../src/app/start/page.tsx'), 'utf8');
const css = readFileSync(join(__dirname, '../../src/app/globals.css'), 'utf8');

describe('onboarding choice board', () => {
  it('uses the board layout, keeps the choice class, and does not truncate a line', () => {
    expect(start).toContain('layout="board"');
    expect(start).toContain('className="choice"');
    expect(start).not.toContain('truncate');
    expect(start).toContain('aria-label="Your seat"');
    expect(start).toContain('sm:justify-end');
    expect(start).toContain('sm:w-auto');
  });

  it('lays five, four and six items out as five, four and three across from 1280', () => {
    expect(css).toContain(".choice-board[data-count='5']");
    expect(css).toContain(".choice-board[data-count='4']");
    expect(css).toContain(".choice-board[data-count='6']");
    expect(css).toContain(".choice-board[data-count='3']");
    expect(css).toContain(".choice-board[data-count='1']");
    expect(css).toContain('grid-column: 1 / -1');
  });

  it('keeps the neutral company mark the logo story owns', () => {
    expect(start).toContain('<CompanyLogo id={player.id} name={player.name} />');
    expect(start).not.toContain('LAYER_STYLE');
  });
});
