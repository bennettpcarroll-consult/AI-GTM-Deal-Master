import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const stage = readFileSync(join(root, 'src/components/reveal/thinking-bubble.tsx'), 'utf8');
const room = readFileSync(join(root, 'src/components/room-session.tsx'), 'utf8');
const sheet = readFileSync(join(root, 'src/components/reveal/deal-sheet.tsx'), 'utf8');
const presences = readFileSync(join(root, 'src/components/reveal/presences.tsx'), 'utf8');

describe('deal room conversation workspace (U1)', () => {
  it('keeps continuous conversation history above the active stage line without uppercase speaker labels', () => {
    const body = stage.slice(stage.indexOf('export function StageLine'), stage.indexOf('export function ReadLine'));
    const quote = body.indexOf('<blockquote');
    const caption = body.indexOf('<figcaption');
    expect(quote).toBeGreaterThan(-1);
    expect(caption).toBeGreaterThan(quote);
    expect(body).not.toMatch(/uppercase/);
    expect(body).toContain('t-stage');
    expect(body).toContain('max-w-stage');
    expect(stage).toContain('export function ConversationHistory');
    expect(room).toContain('<ConversationHistory');
  });

  it('aligns brief, live room and debrief on one framed two-column workspace with an edge-aligned header', () => {
    const stageLayouts = room.match(/layout="stage"/g) ?? [];
    expect(stageLayouts.length).toBeGreaterThanOrEqual(3);
    expect(room).toContain('flow-bar-right');
    expect(room).toContain('max-w-options');
    expect(stage).toContain('data-anchor="read"');
    expect(stage).toMatch(/data-anchor="read"[^>]*mt-2/);
    expect(presences).toContain('lg:hidden');
  });

  it('replaces the empty/cryptic minutes rail with the Live Deal Sheet from Turn 1', () => {
    expect(room).toContain('<DealSheet');
    expect(room).not.toContain('<RecordRail');
    expect(sheet).toContain('aria-label="Deal sheet"');
    expect(sheet).toContain('aria-label="At the table"');
    expect(sheet).toContain('aria-label="Signals to win"');
  });

  it('still commits with 1, 2, 3 and advances with Enter', () => {
    expect(room).toMatch(/Number\(event\.key\)/);
    expect(room).toMatch(/event\.key === 'Enter'/);
  });

  it('caps prior turns in a sliding window and keeps DealSheet sticky across the full grid (U6)', () => {
    const css = readFileSync(join(root, 'src/app/globals.css'), 'utf8');
    expect(stage).toContain('export const RECENT_WINDOW = 2');
    expect(stage).toContain('data-conversation-window');
    expect(stage).toContain('Hide earlier');
    expect(room).toContain('resetKey={stageTurn?.id ?? null}');
    expect(css).not.toMatch(/\.room-grid\s*\{[^}]*items-start/);
    expect(sheet).toContain('lg:sticky lg:top-20');
    expect(sheet).toContain('data-signal-pill={signal}');
  });
});
