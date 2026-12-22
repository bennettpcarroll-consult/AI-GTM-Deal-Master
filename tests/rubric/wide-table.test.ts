import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { roomSource } from '../helpers/room';

const root = join(__dirname, '../..');
const ribbon = readFileSync(join(root, 'src/components/reveal/deal-telemetry-ribbon.tsx'), 'utf8');
const wideTable = readFileSync(join(root, 'src/components/reveal/wide-table-stage.tsx'), 'utf8');
const aside = readFileSync(join(root, 'src/components/reveal/team-aside.tsx'), 'utf8');
const briefSheet = readFileSync(join(root, 'src/components/brief/brief-sheet.tsx'), 'utf8');
const holdLine = readFileSync(join(root, 'src/components/reveal/hold-the-line.tsx'), 'utf8');
const backchannel = readFileSync(join(root, 'src/components/reveal/backchannel-thread.tsx'), 'utf8');
const room = roomSource();
const css = readFileSync(join(root, 'src/app/globals.css'), 'utf8');

describe('Principal Spatial UI Architecture: Focus-Scale, Proximity & Backchannel Deal Room', () => {
  it('uses flex-aware 100dvh .drill-shell, Focus-Scale seats (opacity 0.78, 240ms ease)', () => {
    expect(css).toContain('.drill-shell');
    expect(css).toContain('flex-direction: column');
    expect(css).toContain('height: 100dvh');
    expect(css).toContain('.room-action-dock');
    expect(css).toContain('.room-choice-card');
    expect(css).toContain('.room-reaction-bar');
    expect(css).toContain('.btn-ink-cta');
    expect(css).toContain('240ms cubic-bezier(0.22, 1, 0.36, 1)');
    // Focus-Scale: silent seats contract cleanly at 0.78 opacity (never washed out below 0.7)
    const recededBlock = css.slice(css.indexOf('.table-seat-receded {'), css.indexOf('.table-seat-receded:hover'));
    expect(recededBlock).toContain('opacity: 0.78;');
    expect(recededBlock).not.toMatch(/opacity:\s*0\.[0-6]/);
    expect(room).toContain('drillShell');
    expect(room).toContain('<DealTelemetryRibbon');
    expect(room).toContain('<WideTableStage');
    expect(room).toContain('lg:grid-cols-3');
  });

  it('enforces strict speaker parity & Focus-Scale seating: an unseated speaker is named as dialled in, on the painted stage, and five seats fit', () => {
    expect(wideTable).toContain('isUnseatedGuest');
    // The badge lived only in the drawn table, which no room reached: 43 authored meetings had a speaker with no seat and no
    // word about it (2026-12-22). It now sits over the line in the one stage every room uses.
    expect(wideTable).toMatch(/isUnseatedGuest \? \(\s*<span\s+data-remote-speaker=""/);
    expect(wideTable).toContain('loadCurriculum().room.dialled_in');
    expect(wideTable).toContain('isFiveSeatArc');
    expect(wideTable).toContain('data-speaking={isSpeaker');
    expect(wideTable).toContain('data-table-header=');
    // One stage: the painted room. The drawn table is gone.
    expect(wideTable).not.toMatch(/<svg|TABLE_TOP/);
    // The line never rises over the sticky header on a phone.
    expect(css).toMatch(/\.wide-table-stage \{\s*@apply relative isolate/);
    expect(wideTable).not.toContain('resolvedSpeakerIdx = activeSeatIdx >= 0 ? activeSeatIdx : 0');
  });

  it('eliminates internal scrollbars on Hold the Line (2-column grid) and choice cards (P0-2, P0-3)', () => {
    expect(holdLine).toContain('lg:grid-cols-2');
    expect(holdLine).toContain('speakerName');
    expect(room).toContain('data-dock=');
    expect(room).toContain('data-choice-card=');
    // Individual choice cards inside YOUR MOVE must not have internal overflow-y-auto
    const yourMoveSection = room.slice(room.indexOf('export function YourMoves('), room.indexOf('export function Debrief('));
    expect(yourMoveSection).toContain('aria-label="Your move"');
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

  it('enforces a persistent Side Nudge (one-stagger entrance, zero auto-dismiss, t-nudge, xs avatar) and one CTA at the climax', () => {
    expect(ribbon).toContain('aria-label="Deal telemetry ribbon"');
    expect(ribbon).toContain('aria-keyshortcuts="L"');
    expect(ribbon).toContain('aria-keyshortcuts="C"');
    expect(ribbon).toContain('progressedCount');
    expect(ribbon).not.toContain('aria-label="Open full deal ledger"');
    const reactionFn = room.slice(room.indexOf('function ReactionCard('), room.indexOf('function CatchVerdict('));
    expect(reactionFn).not.toContain('<StageLine');
    expect(reactionFn).toContain('btn-ink-cta');
    // UX-08 (teardown R1, 2026-12-12): one CTA at the climax. The coach stack carries tips, so no "New tip" pill in the dock;
    // the last beat shows how the meeting ended instead.
    expect(reactionFn).not.toContain('New tip from');
    expect(reactionFn).toContain('data-drill-complete');
    expect(reactionFn).not.toContain('title={learnerTurn.content}');
    // R2 (AG-UX-16, Benney 2026-12-13): the coach follows the buyer by one stagger, not 650 ms of dead air.
    expect(aside).toContain('STAGGER_ENTRANCE_MS = MOTION.beat.stagger');
    expect(aside).not.toContain('AUTO_COLLAPSE_MS');
    // Round 10 (one kit): the nudge uses the small role, the retired t-nudge is gone.
    expect(aside).toContain('text-small');
    expect(aside).not.toContain('t-nudge');
    expect(aside).toContain('size="xs"');
    for (const src of [ribbon, wideTable, aside, holdLine]) {
      expect(src).not.toMatch(/framer-motion|@rive-app|setInterval|countdown/i);
    }
  });

  it('keeps receded seat capsules auto-height, aligns listener cues by slot, and never splits compact seat names', () => {
    const compactBlock = css.slice(css.indexOf('.seat-card-compact {'), css.indexOf('}', css.indexOf('.seat-card-compact {')));
    expect(compactBlock).toContain('height: auto;');
    expect(compactBlock).not.toMatch(/max-height:\s*4\dpx/);
    expect(compactBlock).not.toMatch(/^\s*height:\s*4\dpx/m);
    const cueBlock = wideTable.slice(wideTable.indexOf('data-listener-cue='), wideTable.indexOf('className="seat-card-compact'));
    expect(cueBlock).toContain('bubbleAlignClass');
    expect(cueBlock).not.toContain('left-1/2');
    const ui = readFileSync(join(root, 'src/components/ui.tsx'), 'utf8');
    const compactBadge = ui.slice(ui.indexOf("if (variant === 'seat-compact')"), ui.indexOf("if (variant === 'seat-active'"));
    expect(compactBadge).toContain('whitespace-nowrap');
  });

  it('locks targeted table seats on move hover/focus without breaking reduced motion (Wave 2)', () => {
    expect(wideTable).toContain('targetedSeatKeys');
    expect(wideTable).toContain('data-targeted={isTargeted');
    expect(wideTable).toContain('table-seat-targeted');
    expect(room).toContain('targetedSeatKeys={');
    expect(css).toContain('.table-seat-targeted');
    expect(css).toContain('.hold-fill-bar');
  });
});
