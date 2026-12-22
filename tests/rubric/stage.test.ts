import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { roomSource } from '../helpers/room';

const root = join(__dirname, '../..');
const stage = readFileSync(join(root, 'src/components/reveal/thinking-bubble.tsx'), 'utf8');
const room = roomSource();
const sheet = readFileSync(join(root, 'src/components/reveal/deal-sheet.tsx'), 'utf8');
const strip = readFileSync(join(root, 'src/components/reveal/table-strip.tsx'), 'utf8');
const presences = readFileSync(join(root, 'src/components/reveal/presences.tsx'), 'utf8');
const css = readFileSync(join(root, 'src/app/globals.css'), 'utf8');

describe('deal room conversation workspace (U1–U9 Iteration 2)', () => {
  it('keeps StageLine editorial quote above sentence-case attribution without uppercase speaker labels', () => {
    const body = stage.slice(stage.indexOf('export function StageLine'), stage.indexOf('export function ReadLine'));
    const quote = body.indexOf('<blockquote');
    const caption = body.indexOf('<figcaption');
    expect(quote).toBeGreaterThan(-1);
    expect(caption).toBeGreaterThan(quote);
    expect(body).not.toMatch(/uppercase/);
    expect(body).toContain('t-stage');
    expect(body).toContain('max-w-stage');
    expect(stage).toContain('export function ConversationHistory');
    expect(stage).toContain('export function PriorWhisper');
    expect(stage).toContain('aria-label="Meeting transcript"');
  });

  it('aligns brief, live room and debrief on one framed two-column workspace with an edge-aligned flow bar', () => {
    const stageLayouts = room.match(/layout="stage"/g) ?? [];
    expect(stageLayouts.length).toBeGreaterThanOrEqual(3);
    expect(room).toContain('flow-bar-right');
    expect(room).toContain('data-anchor="options"');
    expect(stage).toContain('data-anchor="read"');
    expect(stage).toMatch(/data-anchor="read"[^>]*mt-2/);
    expect(presences).toContain('lg:hidden');
  });

  it('promotes AT THE TABLE above the desktop stage and keeps right rail focused on Deal Ledger + Signals to Win (U9)', () => {
    expect(room).toContain('<TableStrip');
    expect(room).toContain('<DealSheet');
    expect(room).not.toContain('<RecordRail');
    expect(strip).toContain('aria-label="At the table"');
    expect(strip).toContain('opacity-55');
    // The lit seat is marked by its own ink border (PR 182 dropped the floor pointer; audit 2026-12-05 dropped the second ring).
    expect(strip).toContain('data-seat-active');
    expect(strip).not.toContain('truncate');
    expect(sheet).toContain('aria-label="Deal sheet"');
    expect(sheet).toContain('aria-label="Signals to win"');
    expect(sheet).not.toContain('aria-label="At the table"');
    expect(sheet).toContain('data-signal-pill={signal}');
    expect(sheet).toContain('signal-settled');
    expect(css).toContain('.table-strip');
    expect(css).toContain('.signal-settled');
    expect(css).toContain('grid-template-columns: minmax(0, 1fr) 18rem');
    expect(css).not.toMatch(/\.room-grid\s*\{[^}]*items-start/);
  });

  it('enforces one-beat focus and Commit -> React -> Continue separation without simultaneous HEARS + next options (U9)', () => {
    expect(room).toContain('<PriorWhisper');
    expect(room).toContain('<ReactionCard');
    expect(room).toContain('data-reaction-card');
    expect(room).toContain('aria-label="Active statement"');
    // Reaction branch and Prompt branch are mutually exclusive (reaction ? <ReactionCard ... /> : <>...</>)
    // The mutual plan takes the dock first once the meeting is over (wave 7).
    const reactionBranch = room.slice(room.indexOf(') : reaction ? ('), room.lastIndexOf('<DealSheet'));
    expect(reactionBranch).toContain('<ReactionCard');
    expect(reactionBranch).toContain('<YourMoves');
    // Calm colour system: baseline Leaning in stays neutral slate (not persistent profit green)
    expect(presences).not.toContain("leaning_in: 'ring-2 ring-profit'");
  });

  it('still commits with 1, 2, 3 and advances with Enter', () => {
    expect(room).toMatch(/Number\(event\.key\)/);
    expect(room).toMatch(/event\.key === 'Enter'/);
  });
});
