import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { roomSource } from '../helpers/room';

/**
 * Gates from the outside end-to-end UX blueprint (2026-12-09, ledger docs/qa/2026-12-09-ux-blueprint.md):
 * the fixes it found that were real, held so they cannot drift back.
 */
const read = (file: string) => readFileSync(join(__dirname, '../..', file), 'utf8');

describe('UX blueprint fixes', () => {
  it('keeps the room neutral: a layer colour is never a room accent', () => {
    const room = roomSource();
    expect(room).not.toContain('categoryStyle');
    expect(room).toMatch(/const color = COLOR\.ink;/);
  });

  it('keeps one top bar from the setup to the last turn', () => {
    const room = roomSource();
    expect(room.match(/(?<!=)\{roomControls\}/g)?.length).toBe(2);
    // Built once, shown in both phases: the huddle takes the same controls the room shows.
    expect(room.match(/const roomControls = /g)?.length).toBe(1);
    expect(room.match(/<BriefSheet trajectory=\{trajectory\} tip=\{briefTip\} \/>/g)?.length).toBe(2);
    expect(room).not.toMatch(/<p className="t-label" style=\{\{ color \}\}>\s*\{kicker\}/);
  });

  // Round 12, T3: the per-pillar bar and its count left with the pillar cards, so nothing on the Deal page can disagree
  // with the deal board or the meeting number.
  it('has no step bar or step count that could disagree with the deal', () => {
    const path = read('src/app/path/page.tsx');
    expect(path).not.toMatch(/StepSegments|CourseSegments|data-pillar-count/);
  });

  // Round 13 (T1): the skill families left Skills; every Practice link opened a deal meeting the Deal tab already offers.
  it('Skills lists no skill families and no Practice link into the room', () => {
    const skills = read('src/app/skills/page.tsx');
    expect(skills).not.toContain('talk_track');
    expect(skills).not.toContain('/room/');
  });
});
