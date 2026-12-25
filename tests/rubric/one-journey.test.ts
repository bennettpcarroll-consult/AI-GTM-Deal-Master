import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { costSheet, dealEconomics } from '../../src/lib/deal-economics';
import { meetingMission } from '../../src/lib/deal-mission';
import { allPaths } from '../../src/lib/paths';
import { addOrActivateTrajectory, emptyAppState } from '../../src/lib/store';
import { roomSource } from '../helpers/room';

/**
 * One journey (Benney, 2026-12-15, from an outside teardown of Deal page -> huddle -> room, filtered in the thread): the
 * three screens read as one product. One mission sentence on the Deal card and the huddle, its targets the room's win
 * conditions; no timed title card; nothing armed on load, so a carried-over Enter never plays a move; one counter in the
 * room; the huddle pick docked in the room; Veto and New carried onto the seats; the team by face on the backchannel;
 * one roman serif for the buyer's words, on a clear table.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const curriculum = loadCurriculum();
const room = roomSource();
const ribbon = read('src/components/reveal/deal-telemetry-ribbon.tsx');
const trajectoryFor = (path: ReturnType<typeof allPaths>[number]) =>
  addOrActivateTrajectory(emptyAppState(), path.clusterId, path.verticalId, [], '2026-12-15T00:00:00.000Z', path.seatId).trajectories[0]!;

describe('one journey: one mission from the Deal card to the room', () => {
  it('every path and meeting has one mission: the huddle headline is the Deal card goal, its targets in board order', () => {
    for (const path of allPaths(curriculum)) {
      const trajectory = trajectoryFor(path);
      for (const drillIndex of [0, 1, 2]) {
        const mission = meetingMission(curriculum, trajectory, 1, drillIndex, (role) => role);
        expect(mission.goal, path.where).toMatch(/^Meeting \d+: /);
        expect(mission.headline.toLowerCase(), path.where).toBe(mission.goal.replace(/^Meeting \d+:\s*/, '').toLowerCase());
        expect(mission.targets.length, path.where).toBeGreaterThan(0);
      }
    }
    expect(read('src/components/deal-card.tsx')).toContain('meetingMission(');
    expect(room).toContain('anchor={headline}');
    expect(read('src/components/reveal/huddle.tsx')).toContain('data-huddle-targets');
  });

  it('the room has one counter and the win conditions in full words; the deal line stays outside the room', () => {
    expect(room).toContain('lead={meetingLabel}');
    const roomPhase = room.slice(room.indexOf('<FocusScreen\n        layout="stage"\n        drillShell'), room.indexOf('export function HuddleView('));
    expect(roomPhase.length).toBeGreaterThan(1000);
    expect(roomPhase).not.toContain('{kicker}');
    expect(roomPhase).not.toContain('<DealHairline');
    expect(ribbon).toContain('signalLabel(signal)');
    expect(ribbon).not.toContain('signalShort');
    expect(ribbon).toContain('min-h-tap');
  });
});

describe('one journey: nothing on a clock, nothing armed', () => {
  it('opens on the table with the opening line, never a timed card', () => {
    expect(room).not.toContain('MeetingTitleCard');
    expect(room).toContain('data-opening-line=""');
    expect(curriculum.room.huddle.on_table).toContain('{asset}');
  });

  it('focuses the moves group, never a move, and a held Enter advances nothing', () => {
    expect(room).not.toContain("button.choice')?.focus(");
    expect(room).toContain("document.querySelector<HTMLElement>('[data-dock] [data-moves]')?.focus({ preventScroll: true })");
    expect(room.match(/data-moves=""\s+tabIndex=\{-1\}/g)?.length).toBe(2);
    expect(room).toContain('if (isAdvanceKey && event.repeat) return;');
  });
});

describe('one journey: what you carried in comes with you', () => {
  it('docks the huddle pick beside the win conditions, with a peek that Esc closes', () => {
    expect(room).toContain('carried={carried}');
    expect(ribbon).toContain('data-carried-pick');
    expect(ribbon).toContain('data-carried-peek');
    expect(ribbon).toContain("event.key === 'Escape'");
  });

  it('the cost sheet comes into the room corrected on every path', () => {
    for (const path of allPaths(curriculum)) {
      const sheet = costSheet(dealEconomics(curriculum, trajectoryFor(path)), 'Jisoo', curriculum.room.cost_sheet, curriculum.room.deal_desk);
      expect(sheet.fixed, path.where).toHaveLength(3);
      sheet.fixed.forEach((row, index) => {
        if (index === sheet.wrong) expect(row.value, path.where).not.toBe(sheet.rows[index]!.value);
        else expect(row.value, path.where).toBe(sheet.rows[index]!.value);
      });
    }
    expect(curriculum.room.cost_sheet.ask).toMatch(/^One row is wrong\./);
  });

  it('seats carry Veto and New, and the backchannel shows the team by face', () => {
    expect(room).toContain('tags={tagsFor(briefSeats)}');
    expect(room).toContain('tags={tagsFor(atTable)}');
    expect(read('src/components/reveal/wide-table-stage.tsx').match(/<SeatTag /g)?.length).toBe(2);
    expect(read('src/components/reveal/table-strip.tsx')).toContain('<SeatTag ');
    expect(read('src/components/reveal/seat-tag.tsx')).toContain('<VetoBadge />');
    expect(room).toContain('team={[pod.members.rvp, pod.members.se]}');
    expect(ribbon).toContain('<RolePortrait assignment={member.assignment} size="xs" />');
  });
});

describe('one journey: one dialogue face, a clear table', () => {
  it('sets the buyer line in roman serif on a table with no papers, keycaps on the first line', () => {
    expect(read('src/components/reveal/thinking-bubble.tsx')).not.toMatch(/<blockquote className="[^"]*italic/);
    expect(read('src/components/reveal/wide-table-stage.tsx')).not.toContain('<TableProps');
    expect(room).toContain('<span className="pt-1 t-small leading-snug text-ink">{move.text}</span>');
    expect(read('src/app/globals.css')).toMatch(/\.seat-card-active \{[^}]*colors\.tableInkBorder/);
  });
});
