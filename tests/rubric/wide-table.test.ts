import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const ribbon = readFileSync(join(root, 'src/components/reveal/deal-telemetry-ribbon.tsx'), 'utf8');
const wideTable = readFileSync(join(root, 'src/components/reveal/wide-table-stage.tsx'), 'utf8');
const aside = readFileSync(join(root, 'src/components/reveal/team-aside.tsx'), 'utf8');
const room = readFileSync(join(root, 'src/components/room-session.tsx'), 'utf8');
const css = readFileSync(join(root, 'src/app/globals.css'), 'utf8');

describe('Spatial Spec v4: Wide Table POV & Diegetic Team Aside', () => {
  it('replaces the permanent right sidebar with a horizontal 44px DealTelemetryRibbon', () => {
    expect(ribbon).toContain('aria-label="Deal telemetry ribbon"');
    expect(ribbon).toContain('Deal ledger');
    expect(ribbon).toContain('#call-backchannel');
    expect(ribbon).toContain('floor');
    expect(room).toContain('<DealTelemetryRibbon');
    // Live room uses WideTableStage + 3-column Action Dock rather than the old two-column right-sidebar split
    expect(room).toContain('<WideTableStage');
    expect(room).toContain('lg:grid-cols-3');
  });

  it('places up to 4 stakeholder seats on perimeter table corners with collision-safe thought bubbles', () => {
    expect(wideTable).toContain('aria-label="Wide table deal room stage"');
    expect(wideTable).toContain('viewBox="0 0 960 440"');
    expect(wideTable).toContain("'left-flank'");
    expect(wideTable).toContain("'far-left'");
    expect(wideTable).toContain("'far-right'");
    expect(wideTable).toContain("'right-flank'");
    expect(wideTable).toContain('assignRoomArchetypes');
    expect(wideTable).toContain('<RolePortrait');
    expect(wideTable).toContain('table-thought-bubble');
    expect(wideTable).toContain('table-seat-active');
    expect(wideTable).toContain('table-seat-receded');
    expect(wideTable).toContain('Account Executive');
    expect(css).toContain('.wide-table-stage');
    expect(css).toContain('.table-corner-far-left');
    expect(css).toContain('.table-corner-far-right');
    expect(css).toContain('.table-corner-left-flank');
    expect(css).toContain('.table-corner-right-flank');
  });

  it('implements the 3-state Diegetic Team Aside (ping, quiet pill, slide-over drawer) without Framer Motion or timers', () => {
    expect(aside).toContain("export type TeamAsideMode = 'ping' | 'pill' | 'drawer'");
    expect(aside).toContain('aria-label="Team aside whisper"');
    expect(aside).toContain("mode === 'pill'");
    expect(aside).toContain('export function TeamAsideDrawer');
    expect(aside).toContain('role="dialog"');
    expect(aside).toContain("event.key === 'Escape'");
    expect(room).toContain('<TeamAside');
    expect(room).toContain('<TeamAsideDrawer');
    // Strictly CSS-only choreography (G01) and zero countdown timers (G07)
    for (const src of [ribbon, wideTable, aside]) {
      expect(src).not.toMatch(/framer-motion|@rive-app|setInterval|countdown/i);
    }
  });
});
