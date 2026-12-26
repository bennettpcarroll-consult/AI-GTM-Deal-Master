import { describe, expect, it } from 'vitest';
import { dealBrief } from '../../src/lib/brief';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import type { Tier } from '../../src/lib/curriculum/schema';
import { meetingMission } from '../../src/lib/deal-mission';
import { carryFrom, chooseMove, currentBeat, seatPostureFor, setUpRoom, withPrep } from '../../src/lib/deal-room';
import { prepAsk, prepOptions, sheetCaught, type PrepOption } from '../../src/lib/meeting-prep';
import { allPaths } from '../../src/lib/paths';
import type { Trajectory } from '../../src/lib/store';
import { playDeal } from '../helpers/play-deal';

/**
 * Fresh prep before every meeting (Benney, 2026-12-26: the huddle "feels a bit repetitive", and its work should come
 * "from the deal journey and context"). Before this, two questions and eight labels served all 1,044 huddles.
 * Every deal is played strong, and each huddle is read with only the meetings held before it.
 */
const curriculum = loadCurriculum();
const words = (text: string) => text.trim().split(/\s+/).length;
const { jobs } = curriculum.room.prep;

/** Meetings with one job at the table, where the second piece of work is for nobody there. Lower it, never raise it. */
const NOBODY_MAX = 12;
/** The most often one reason for a person is given in a deal. Lower it, never raise it. */
const SAME_REASON_MAX = 5;

function huddle(path: ReturnType<typeof allPaths>[number], deal: Trajectory, meeting: number, cold?: string[]) {
  const tier = Math.ceil(meeting / 3) as Tier;
  const drillIndex = (meeting - 1) % 3;
  const carried = carryFrom(deal.sessions, tier, curriculum.rubrics[tier].drills.map((drill) => drill.id), drillIndex);
  const room = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex, carry: cold ? { meeting: meeting - 1, ...carried, cold } : carried });
  const rival = dealBrief(curriculum, deal).company?.rival?.name ?? null;
  const said = carried?.quote?.content;
  const options = prepOptions(room.rc, room.state.sim.targetSignals, meeting, { sessions: deal.sessions, yearOne: meeting > 1 ? 'A$1M' : null, rival, ...(said ? { said } : {}), nameFor: (role) => role });
  return { ...room, meeting, said, options, ask: prepAsk(room.rc, meeting, rival), headline: meetingMission(curriculum, deal, tier, drillIndex, (role) => role).headline };
}

const deals = allPaths(curriculum).map((path) => {
  const { deal } = playDeal(curriculum, path, () => 'elite');
  const before = (meeting: number): Trajectory => {
    const { finalReview: _review, ...rest } = deal;
    return { ...rest, sessions: deal.sessions.slice(0, meeting - 1) };
  };
  return { path, before, huddles: Array.from({ length: 12 }, (_, index) => huddle(path, before(index + 1), index + 1)) };
});

describe('fresh prep: the work', () => {
  it('has a job of its own for every meeting, each with four pieces of work, none said twice', () => {
    expect(new Set(jobs.map((job) => job.ask)).size).toBe(12);
    const work = jobs.flatMap((job) => Object.values(job.work));
    expect(new Set(work.map(({ title }) => title)).size).toBe(48);
    expect(new Set(work.map(({ line }) => line)).size).toBe(48);
  });

  it('keeps it short and plain', () => {
    for (const { ask, work } of jobs) {
      expect(words(ask), ask).toBeLessThanOrEqual(14);
      for (const { title, line } of Object.values(work)) {
        expect(words(title), title).toBeLessThanOrEqual(9);
        expect(words(line), line).toBeLessThanOrEqual(14);
        expect(`${title}${line}`).not.toMatch(/[—!;]/);
      }
    }
  });
});

describe('fresh prep: every meeting of every deal', () => {
  it('never offers the same work, asks the same question or sets the same goal twice in a deal', () => {
    for (const { path, huddles } of deals) {
      expect(new Set(huddles.flatMap(({ options }) => options.map(({ title }) => title))).size, path.where).toBe(24);
      expect(new Set(huddles.map(({ ask }) => ask)).size, path.where).toBe(12);
      expect(new Set(huddles.map(({ headline }) => headline)).size, path.where).toBe(12);
    }
  });

  it('is for two different people who are in the meeting', () => {
    let nobody = 0;
    for (const { path, huddles } of deals) {
      for (const { rc, options, meeting } of huddles) {
        const [first, second] = options.map(({ who }) => who);
        if (!first || !second) nobody += 1;
        else expect(first, `${path.where}, meeting ${meeting}`).not.toBe(second);
        for (const { who } of options) if (who) expect(rc.away, `${path.where}, meeting ${meeting}`).not.toContain(who);
      }
    }
    expect(nobody, 'only ever falls').toBeLessThanOrEqual(NOBODY_MAX);
  });

  it('says why them from the deal so far: their own words are real, and never the ones the RVP just read out', () => {
    for (const { path, before, huddles } of deals) {
      const reasons = new Map<string, number>();
      for (const { meeting, options, said } of huddles) {
        for (const { who, anchor } of options) {
          if (!who) continue;
          reasons.set(anchor, (reasons.get(anchor) ?? 0) + 1);
          expect(anchor, path.where).not.toMatch(/\{\w+\}/);
          const quote = /, meeting (\d+) · “(.+)”$/.exec(anchor);
          if (!quote) continue;
          const held = before(meeting).sessions[Number(quote[1]) - 1]!;
          expect(held.transcript.some((turn) => turn.speakerRole === who && turn.reveal === 'verbatim' && turn.content.includes(quote[2]!)), `${path.where}: ${anchor}`).toBe(true);
          expect(quote[2]).not.toBe(said);
        }
      }
      expect(Math.max(...reasons.values()), `${path.where}, only ever falls`).toBeLessThanOrEqual(SAME_REASON_MAX);
    }
  });
});

describe('fresh prep: somebody who comes in guarded', () => {
  it('is always one of the two, whoever they are, and work done for them wins them back on the first strong move', () => {
    let stillGuarded = 0;
    let read = 0;
    for (const { path, before, huddles } of deals) {
      for (const { meeting, rc: usual } of huddles.slice(1)) {
        const table = usual.arc ? Object.values(usual.arc.cast).map((member) => `${member.name}, ${member.role}`) : usual.roles;
        for (const who of table.filter((each) => !usual.away.includes(each))) {
          const where = `${path.where}, meeting ${meeting}: ${who}`;
          const { rc, state, options } = huddle(path, before(meeting), meeting, [who]);
          const theirs = options.find((option) => option.who === who);
          expect(theirs, where).toBeDefined();
          expect(theirs!.anchor, where).toContain('Guarded');
          const after = (covers: PrepOption['covers']) => {
            const room = withPrep(rc, covers);
            return seatPostureFor(chooseMove(room, state, currentBeat(room, state)!.moves.findIndex((move) => move.kind === 'elite')).state, who);
          };
          expect(after(theirs!.covers), where).not.toBe('guarded');
          read += 1;
          if (after(options.find((option) => option !== theirs)!.covers) === 'guarded') stillGuarded += 1;
        }
      }
    }
    // The choice counts: leave them, and in most meetings they are still guarded.
    expect(stillGuarded / read).toBeGreaterThan(0.5);
  });
});

describe('fresh prep: the cost sheet', () => {
  it('has its wrong row caught once a deal', () => {
    const { rc } = deals[0]!.huddles[7]!;
    expect(jobs.flatMap((job, index) => (job.sheet ? [index + 1] : []))).toEqual([2, 8]);
    expect(sheetCaught(rc, undefined, 8)).toBe(false);
    expect(sheetCaught(rc, { '1:1': 'prep-2-risk' }, 8)).toBe(false);
    expect(sheetCaught(rc, { '1:1': 'prep-2-money' }, 8)).toBe(true);
    expect(sheetCaught(rc, { '1:1': 'prep-2-money' }, 2)).toBe(false);
  });
});
