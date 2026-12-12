import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const ribbon = readFileSync(join(root, 'src/components/reveal/deal-telemetry-ribbon.tsx'), 'utf8');
const wideTable = readFileSync(join(root, 'src/components/reveal/wide-table-stage.tsx'), 'utf8');
const aside = readFileSync(join(root, 'src/components/reveal/team-aside.tsx'), 'utf8');
const briefSheet = readFileSync(join(root, 'src/components/brief/brief-sheet.tsx'), 'utf8');
const holdLine = readFileSync(join(root, 'src/components/reveal/hold-the-line.tsx'), 'utf8');
const backchannel = readFileSync(join(root, 'src/components/reveal/backchannel-thread.tsx'), 'utf8');
const room = readFileSync(join(root, 'src/components/room-session.tsx'), 'utf8');
const css = readFileSync(join(root, 'src/app/globals.css'), 'utf8');

describe('Principal Spatial UI Architecture: Boardroom Gravity Well & Zero-Overflow Deal Room', () => {
  it('uses flex-aware 100dvh .drill-shell and .boardroom-cluster with 24–28px orbital proximity & opacity-1 seats', () => {
    expect(css).toContain('.drill-shell');
    expect(css).toContain('flex-direction: column');
    expect(css).toContain('height: 100dvh');
    expect(css).toContain('.boardroom-cluster');
    expect(css).toContain('column-gap: 28px');
    expect(css).toContain('row-gap: 24px');
    expect(css).toContain('.room-action-dock');
    expect(css).toContain('.btn-ink-cta');
    // Hard Invariant #4: Never dim inactive seat cards below 0.7 opacity
    const recededBlock = css.slice(css.indexOf('.table-seat-receded {'), css.indexOf('.table-seat-receded:hover'));
    expect(recededBlock).toContain('opacity: 1;');
    expect(recededBlock).not.toMatch(/opacity:\s*0\.[0-6]/);
    expect(room).toContain('drillShell');
    expect(room).toContain('<DealTelemetryRibbon');
    expect(room).toContain('<WideTableStage');
    expect(room).toContain('lg:grid-cols-3');
  });

  it('enforces strict speaker parity (P0-1): unseated guests never highlight a bystander seat and 5-seat arc is supported', () => {
    expect(wideTable).toContain('isUnseatedGuest');
    expect(wideTable).toContain('isFiveSeatArc');
    expect(wideTable).toContain('table-top-row-arc');
    expect(wideTable).toContain('data-speaking={isSpeaker');
    expect(wideTable).toContain('data-table-header=');
    expect(wideTable).toContain('table-temp-wash');
    expect(wideTable).toContain('COLOR.tableSurface');
    expect(wideTable).toContain('COLOR.tableBorder');
    expect(wideTable).toContain('COLOR.tableBevel');
    expect(wideTable).not.toContain('resolvedSpeakerIdx = activeSeatIdx >= 0 ? activeSeatIdx : 0');
  });

  it('eliminates internal scrollbars on Hold the Line (2-column grid) and choice cards (P0-2, P0-3)', () => {
    expect(holdLine).toContain('lg:grid-cols-2');
    expect(holdLine).toContain('speakerName');
    expect(room).toContain('data-dock=');
    expect(room).toContain('data-choice-card=');
    // Individual choice cards inside YOUR MOVE must not have internal overflow-y-auto
    const yourMoveSection = room.slice(room.indexOf('aria-label="Your move"'), room.indexOf('{done && !beat'));
    expect(yourMoveSection).not.toContain('overflow-y-auto');
  });

  it('portals Brief and Backchannel drawers to document.body at z-50 and keeps newest messages immediately visible (P0-5, P0-6)', () => {
    expect(briefSheet).toContain('createPortal');
    expect(aside).toContain('createPortal');
    expect(aside).toContain('whitespace-nowrap');
    expect(backchannel).toContain('whitespace-nowrap');
    // Newest backchannel message below New divider must not start at opacity 0 via animate-rise
    const latestBlock = backchannel.slice(backchannel.indexOf('key={latest.id}'));
    expect(latestBlock).not.toContain('animate-rise');
  });

  it('derives telemetry signals from one selector, prevents duplicate quote in Row 4, and guards CSS-only zero-timer rules', () => {
    expect(ribbon).toContain('aria-label="Deal telemetry ribbon"');
    expect(ribbon).toContain('aria-keyshortcuts="L"');
    expect(ribbon).toContain('aria-keyshortcuts="C"');
    expect(ribbon).toContain('progressedCount');
    expect(ribbon).not.toContain('aria-label="Open full deal ledger"');
    const reactionFn = room.slice(room.indexOf('function ReactionCard('), room.indexOf('function CatchVerdict('));
    expect(reactionFn).not.toContain('<StageLine');
    expect(reactionFn).toContain('btn-ink-cta');
    expect(reactionFn).not.toContain('title={learnerTurn.content}');
    expect(aside).toContain('AUTO_COLLAPSE_MS = 4500');
    for (const src of [ribbon, wideTable, aside, holdLine]) {
      expect(src).not.toMatch(/framer-motion|@rive-app|setInterval|countdown/i);
    }
  });
});
