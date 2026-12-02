import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const stage = readFileSync(join(root, 'src/components/reveal/thinking-bubble.tsx'), 'utf8');
const room = readFileSync(join(root, 'src/components/room-session.tsx'), 'utf8');

describe('journalistic stage line', () => {
  it('puts the quote before the byline and never sets the speaker in small caps', () => {
    const body = stage.slice(stage.indexOf('export function StageLine'), stage.indexOf('export function ReadLine'));
    const quote = body.indexOf('<blockquote');
    const caption = body.indexOf('<figcaption');
    expect(quote).toBeGreaterThan(-1);
    expect(caption).toBeGreaterThan(quote);
    expect(body).not.toMatch(/uppercase/);
    expect(body).toContain('{prior.content}');
    expect(body).toContain('t-stage');
    expect(body).toContain('max-w-stage');
  });

  it('keeps the aside on the line and the options in their measure', () => {
    expect(stage).toContain('data-anchor="read"');
    expect(stage).toMatch(/data-anchor="read"[^>]*mt-2/);
    expect(room).toContain('max-w-options');
    expect(room).toContain("prior={prior}");
  });

  it('still commits with 1, 2, 3 and advances with Enter', () => {
    expect(room).toMatch(/Number\(event\.key\)/);
    expect(room).toMatch(/event\.key === 'Enter'/);
  });
});
