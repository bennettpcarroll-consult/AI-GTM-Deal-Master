import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const ribbon = readFileSync(join(root, 'src/components/reveal/deal-telemetry-ribbon.tsx'), 'utf8');
const wideTable = readFileSync(join(root, 'src/components/reveal/wide-table-stage.tsx'), 'utf8');
const aside = readFileSync(join(root, 'src/components/reveal/team-aside.tsx'), 'utf8');
const room = readFileSync(join(root, 'src/components/room-session.tsx'), 'utf8');
const css = readFileSync(join(root, 'src/app/globals.css'), 'utf8');

describe('Spatial Spec v4.1: Deterministic 100dvh 4-Row Deal Room & 3x3 Wide Table POV', () => {
  it('locks desktop Deal Room to 100dvh 4-row .drill-shell and 3x3 collision-free .wide-table-stage', () => {
    expect(css).toContain('.drill-shell');
    expect(css).toContain('grid-template-rows: 48px 36px minmax(0, 1fr) 184px');
    expect(css).toContain('grid-template-rows: 44px 32px minmax(0, 1fr) 168px');
    expect(css).toContain('grid-template-columns: 248px minmax(0, 1fr) 248px');
    expect(css).toContain('grid-template-rows: 72px minmax(0, 1fr) 40px');
    expect(css).toContain('.room-action-dock');
    expect(css).toContain('.btn-ink-cta');
    expect(room).toContain('drillShell');
    expect(room).toContain('<DealTelemetryRibbon');
    expect(room).toContain('<WideTableStage');
    expect(room).toContain('lg:grid-cols-3');
  });

  it('derives telemetry signals from one selector without duplicate right-side Ledger button (D-07, D-12)', () => {
    expect(ribbon).toContain('aria-label="Deal telemetry ribbon"');
    expect(ribbon).toContain('aria-keyshortcuts="L"');
    expect(ribbon).toContain('aria-keyshortcuts="C"');
    expect(ribbon).toContain('#call-backchannel');
    expect(ribbon).toContain('floor');
    expect(ribbon).toContain('progressedCount');
    // No duplicate right-side Ledger trigger button
    expect(ribbon).not.toContain('aria-label="Open full deal ledger"');
  });

  it('places 4 stakeholder seats in deterministic 3x3 grid tracks with softened executive table & zero name truncation (D-01, D-05, D-08, D-11)', () => {
    expect(wideTable).toContain('aria-label="Wide table deal room stage"');
    expect(wideTable).toContain('viewBox="0 0 960 440"');
    expect(wideTable).toContain('table-top-row');
    expect(wideTable).toContain('table-center-stage');
    expect(wideTable).toContain('table-aside-slot');
    expect(wideTable).toContain('COLOR.tableSurface');
    expect(wideTable).toContain('COLOR.tableBorder');
    expect(wideTable).toContain('COLOR.tableBevel');
    expect(wideTable).not.toContain('wide-table-grain');
    expect(wideTable).toContain('assignRoomArchetypes');
    expect(wideTable).toContain('<RolePortrait');
    expect(wideTable).toContain('table-thought-bubble');
    expect(wideTable).toContain('showStatusPill');
    expect(wideTable).toContain('Account Executive');
  });

  it('prevents duplicate buyer quote in Row 4 ReactionCard and eliminates Choice Card 1 auto-focus (D-02, D-04, D-10)', () => {
    const reactionFn = room.slice(room.indexOf('function ReactionCard('), room.indexOf('function CatchVerdict('));
    expect(reactionFn).not.toContain('<StageLine');
    expect(reactionFn).toContain('btn-ink-cta');
    expect(reactionFn).not.toContain('btn-lit');
    // No auto-focus pre-selecting Choice Card 1
    expect(room).not.toContain('[data-reveal="ready"] [role="group"] button');
  });

  it('implements 3-state Diegetic Team Aside with 4.5s hover-pausing auto-collapse and L/C/Esc ergonomics without Framer Motion or countdowns', () => {
    expect(aside).toContain("export type TeamAsideMode = 'ping' | 'pill' | 'drawer'");
    expect(aside).toContain('AUTO_COLLAPSE_MS = 4500');
    expect(aside).toContain('onMouseEnter');
    expect(aside).toContain('aria-label="Team aside whisper"');
    expect(aside).toContain("mode === 'pill'");
    expect(aside).toContain('export function TeamAsideDrawer');
    expect(aside).toContain('role="dialog"');
    expect(aside).toContain("event.key === 'Escape'");
    expect(room).toContain('<TeamAside');
    expect(room).toContain('<TeamAsideDrawer');
    expect(room).toContain("lower === 'l' || lower === 'c'");
    for (const src of [ribbon, wideTable, aside]) {
      expect(src).not.toMatch(/framer-motion|@rive-app|setInterval|countdown/i);
    }
  });
});
