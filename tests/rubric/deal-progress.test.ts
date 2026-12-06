import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { canvasMove } from '../../src/lib/canvas';
import { focusSeats, IN_PLAY } from '../../src/lib/cast-focus';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { TIERS } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, roomDone, setUpRoom } from '../../src/lib/deal-room';
import { forecastFor } from '../../src/lib/forecast';
import { allPaths } from '../../src/lib/paths';
import { splitSpeaker } from '../../src/lib/reveal';

const curriculum = loadCurriculum();
const root = join(__dirname, '../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

/**
 * Deal progression and a focused cast (Benney, 2026-12-06): "once we add characters in and it gets quite busy, the
 * header overflows". On every path, at every beat, the strip shows the speaker, at most two people in play and one
 * stack, so a committee of any size fits one row. The deal canvas and forecast move inside the room, not only after.
 */
describe('cast strip: who matters right now, on every path', () => {
  it('never shows more than the speaker, two in play and one stack, and loses nobody', () => {
    let widest = 0;
    for (const path of allPaths(curriculum)) for (const tier of TIERS) {
      const { rc, state, payload } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex: 1 });
      const base = rc.arc ? Object.values(rc.arc.cast).map((member) => ({ key: `${member.name}, ${member.role}`, name: member.name, role: member.role })) : payload.personas.map((persona) => ({ key: persona.role, name: persona.role, role: '' }));
      let rs = state;
      for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
        const spoken = rs.sim.turns.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole);
        const extra = [...new Set(spoken)].filter((role) => !base.some((seat) => seat.key === role || role.endsWith(`, ${seat.role}`) || seat.role === role)).map((role) => ({ key: role, ...splitSpeaker(role) }));
        const seats = [...base, ...extra];
        widest = Math.max(widest, seats.length);
        const active = spoken.at(-1);
        const { lit, inPlay, rest } = focusSeats(seats, active, spoken);
        const shown = (lit ? 1 : 0) + inPlay.length;
        expect(shown + rest.length, path.where).toBe(seats.length);
        expect(shown, `${path.where} pillar ${tier}`).toBeLessThanOrEqual(IN_PLAY + 2);
        if (rest.length > 0) expect(shown, path.where).toBeLessThanOrEqual(IN_PLAY + 1);
        if (active && lit) expect(spoken.at(-1)).toContain(lit.role || lit.name);
        const beat = currentBeat(rc, rs)!;
        rs = chooseMove(rc, rs, Math.max(0, beat.moves.findIndex((move) => move.kind === 'elite'))).state;
      }
    }
    // The authored arcs seat eight by Pillar 03; the strip is built for that.
    expect(widest).toBeGreaterThanOrEqual(7);
  });

  it('puts the people last heard from beside the speaker', () => {
    const seats = ['A', 'B', 'C', 'D', 'E', 'F'].map((name) => ({ key: `${name}, R${name}`, name, role: `R${name}` }));
    const { lit, inPlay, rest } = focusSeats(seats, 'E, RE', ['A, RA', 'C, RC', 'B, RB', 'E, RE']);
    expect(lit?.name).toBe('E');
    expect(inPlay.map((seat) => seat.name)).toEqual(['B', 'C']);
    expect(rest.map((seat) => seat.name)).toEqual(['A', 'D', 'F']);
  });

  it('draws every face through one cast, at every width, with no scrolling row', () => {
    const strip = read('src/components/reveal/table-strip.tsx');
    expect(strip).toContain('assignRoomArchetypes(seats, accountSeed)');
    expect(strip).not.toContain('overflow-x-auto');
    expect(read('src/components/room-session.tsx')).not.toContain('<Presences');
  });
});

describe('deal progression moves inside the room', () => {
  it('lights only what the meeting added, from buyer proof', () => {
    const path = allPaths(curriculum)[0]!;
    const { rc, state } = setUpRoom(curriculum, { ...path, tier: 1, mode: 'drill', drillIndex: 0 });
    let rs = state;
    for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
      const beat = currentBeat(rc, rs)!;
      rs = chooseMove(rc, rs, Math.max(0, beat.moves.findIndex((move) => move.kind === 'elite'))).state;
    }
    const meeting = { tier: 1 as const, bindings: rs.sim.bindings, transcript: rs.sim.turns };
    const first = canvasMove([], meeting);
    expect(first.fresh.size).toBeGreaterThan(0);
    expect([...first.fresh]).toEqual([...first.known]);
    // The same meeting again adds nothing new.
    expect(canvasMove([meeting], meeting).fresh.size).toBe(0);
    // The forecast counts the live meeting before it is saved.
    const live = forecastFor(curriculum, { sessions: [] }, { tier: 1, bindings: rs.sim.bindings });
    expect(live.verified).toBeGreaterThan(forecastFor(curriculum, { sessions: [] }).verified);
  });

  it('moves only when motion is allowed, and shows the track in the ledger, the phone pill and the debrief', () => {
    const css = read('src/app/globals.css');
    const motion = css.slice(css.indexOf('@keyframes track-fill'));
    expect(motion.indexOf('.track-fill {')).toBeGreaterThan(motion.indexOf('prefers-reduced-motion: no-preference'));
    expect(read('src/components/reveal/deal-sheet.tsx')).toContain('<DealTrack');
    expect((read('src/components/room-session.tsx').match(/<DealTrack/g) ?? []).length).toBe(2);
    expect(read('src/components/deal-canvas.tsx')).toContain('canvas-fresh');
  });
});
