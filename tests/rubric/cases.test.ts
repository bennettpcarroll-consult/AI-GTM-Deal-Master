import { describe, expect, it } from 'vitest';
import { caseTracks, casesFor, loadCases, staleCaseFacts } from '../../src/lib/cases';
import { loadCompetition, seatById } from '../../src/lib/competition';
import { arcFor, loadCurriculum } from '../../src/lib/curriculum/load';
import { CASE_VERTICAL_IDS } from '../../src/lib/curriculum/schema';
import { loadFieldSignals } from '../../src/lib/field-signals';
import { PORTRAIT_MANIFEST } from '../../src/data/cast/cast-registry';
import interrupts from '../../curriculum/interrupts.json';

const curriculum = loadCurriculum();
const competition = loadCompetition();
const cases = loadCases();
const words = (text: string) => text.trim().split(/\s+/).length;

describe('case files: bespoke deals up front, every claim cited (Benney, 2026-12-05)', () => {
  it('belongs to a real seat, and a live case opens that seat’s own arc on its industry', () => {
    for (const item of cases) {
      expect(seatById(competition, item.cluster, item.seat), item.id).toBeDefined();
      if (item.status !== 'live') continue;
      expect(item.vertical, `${item.id}: a live case names its industry`).toBeDefined();
      const arc = arcFor(curriculum, item.cluster, item.vertical!, item.seat);
      expect(arc?.seat, `${item.id}: no company arc to play`).toBe(item.seat);
      expect(arc?.account.name, item.id).toBe(item.title);
    }
  });

  it('shows a path only its own company × industry cases, and case industries only under their track (Benney, 2026-12-06)', () => {
    expect(casesFor('mistral', 'banking_fsi').map((item) => item.id)).toEqual(['cba']);
    expect(casesFor('mistral', 'government').map((item) => item.id)).toEqual(['federal']);
    expect(casesFor('mistral', 'defence').map((item) => item.id)).toEqual(['defence']);
    expect(casesFor('mistral', 'insurance')).toEqual([]);
    expect(casesFor('openai', 'banking_fsi')).toEqual([]);
    expect(caseTracks('mistral')).toEqual([{ track: 'Public Sector', cases: cases.filter((item) => item.track === 'Public Sector') }]);
    for (const item of cases) {
      // A live case sits on one industry; a case still in build sits only on its track.
      if (item.status === 'live') expect(item.vertical, item.id).toBeDefined();
      else expect(Boolean(item.track) && !item.vertical, item.id).toBe(true);
      // A case industry is never a market industry: it plays only under its track.
      if (item.vertical && (CASE_VERTICAL_IDS as readonly string[]).includes(item.vertical)) expect(item.track, item.id).toBeDefined();
    }
  });

  it('pins only real field signals as a scene’s peer proof, and counters only rivals the company meets', () => {
    const ids = new Set(loadFieldSignals().signals.map((signal) => signal.id));
    for (const arc of Object.values(curriculum.arcs))
      for (const pillar of arc.pillars) for (const scene of [...pillar.drills, pillar.capstone]) if (scene.proof) expect(ids.has(scene.proof), `${arc.id}: ${scene.proof}`).toBe(true);
    for (const item of cases) {
      const seat = seatById(competition, item.cluster, item.seat)!;
      for (const rival of Object.keys(item.counters ?? {})) expect(Object.keys(seat.counters ?? {}), `${item.id}: ${rival}`).toContain(rival);
      // A case's own rival (Coles weighs its own build) is one the company meets, and the buyer names it in the room.
      if (item.rival) {
        expect(Object.keys(item.counters ?? {}), `${item.id}: counter for ${item.rival}`).toContain(item.rival);
        expect(item.room_line, `${item.id}: room line naming ${item.rival}`).toBeTruthy();
      }
    }
  });

  it('names every company-arc person after a portrait, so face, name strip and lines agree', () => {
    const portraits = new Set(PORTRAIT_MANIFEST.map((portrait) => portrait.firstName));
    const paths = (interrupts as { paths: Record<string, Record<string, { speaker: string }>> }).paths;
    for (const arc of Object.values(curriculum.arcs).filter((item) => item.seat)) {
      for (const pillar of arc.pillars) for (const person of pillar.cast) expect(portraits.has(person.name.split(' ')[0]), `${arc.id}: ${person.name}`).toBe(true);
      for (const interrupt of Object.values(paths[arc.id] ?? {})) expect(portraits.has(interrupt.speaker.split(' ')[0]), `${arc.id}: ${interrupt.speaker}`).toBe(true);
    }
  });

  it('says what a case is modelled on and that its people are not real', () => {
    for (const item of cases) expect(item.modelled_on, item.id).toMatch(/simulated|fictional|No real/);
  });

  it('keeps facts short, dated, sourced over https and recently checked', () => {
    for (const item of cases) for (const fact of item.facts) expect(words(fact.text), `${item.id}: ${fact.text}`).toBeLessThanOrEqual(18);
    expect(staleCaseFacts(cases, new Date(), competition.recheck_days)).toEqual([]);
  });

  it('never repeats a move or a fact line across cases', () => {
    const lines = cases.flatMap((item) => [...item.moves, item.play, item.situation]);
    expect(new Set(lines).size).toBe(lines.length);
  });
});
