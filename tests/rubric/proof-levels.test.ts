import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { dealBoard, proofLevels } from '../../src/lib/deal-board';
import { dealCalendar } from '../../src/lib/deal-calendar';
import { currentBeat, setUpRoom, chooseMove, roomDone } from '../../src/lib/deal-room';
import { datedSteps, forecastFor, needLabel } from '../../src/lib/forecast';
import { allPaths } from '../../src/lib/paths';
import type { Tier } from '../../src/lib/curriculum/schema';
import type { Trajectory } from '../../src/lib/store';
import { meetingOf, playDeal } from '../helpers/play-deal';

/**
 * Proof that deepens (rigor audit 2026-12-21, wave 5). One meeting is a claim, a second corroborates it, and a dated
 * step commits it, so a deal still has somewhere to go in its last four meetings.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const DATE = /\b(?:(?:Mon|Tues|Wednes|Thurs|Fri)day|\d{1,2}(?:st|nd|rd|th)|today|tonight|tomorrow|this (?:week|month)|week one|first|third|fifth|sixth|seventh|eighth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|28th|June|October|December|February|March|April|May)\b/i;
const upTo = (deal: Trajectory, meetings: number): Trajectory => ({ ...deal, finalReview: undefined, sessions: deal.sessions.slice(0, meetings) });

describe('three levels of proof', () => {
  it('strong play moves the deal in every meeting from 9 to 12, on every path', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite');
      for (const [index, meeting] of [9, 10, 11, 12].entries()) {
        const forecast = forecastFor(curriculum, upTo(deal, meeting));
        expect(forecast.label, `${path.where} meeting ${meeting}`).toBe('Procurement');
        expect(forecast.dates, `${path.where} meeting ${meeting}`).toMatchObject({ agreed: index + 1, total: 4, missed: 0 });
      }
      expect(dealBoard(curriculum, deal).filter((row) => row.level === 'committed').length, path.where).toBeGreaterThanOrEqual(3);
    }
  });

  it('Procurement never opens on a claim: the signer and the rival each have to hold in two meetings', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite');
      const six = forecastFor(curriculum, upTo(deal, 6));
      expect(six.stage, path.where).toBe(2);
      expect(six.again, path.where).toContain('competition');
      expect(needLabel(six, 'competition', 'Competition', curriculum.room.board)).toBe('Competition again');
      expect(forecastFor(curriculum, upTo(deal, 8)).stage, path.where).toBe(3);
      const levels = proofLevels(deal.sessions.slice(0, 8));
      for (const signal of ['economic_buyer', 'competition'] as const) expect(levels.get(signal), path.where).toBe('corroborated');
    }
  });

  it('the board quotes the dated step, in the words of the buyer who agreed it', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 12);
      const last = deal.sessions.at(-1)!;
      const row = dealBoard(curriculum, deal).find((item) => item.signal === last.commitment!.signal)!;
      const turn = last.transcript.find((item) => item.id === last.commitment!.turnId)!;
      expect(turn.speaker).toBe('buyer');
      expect(row, path.where).toMatchObject({ level: 'committed', quote: turn.content, by: turn.speakerRole, meetingNumber: 12 });
      // A later meeting that hears a committed signal again keeps the dated step on the board.
      for (const held of dealBoard(curriculum, deal).filter((item) => item.level === 'committed')) {
        const steps = deal.sessions.filter((session) => session.commitment?.signal === held.signal).map((session) => session.transcript.find((item) => item.id === session.commitment!.turnId)!.content);
        expect(steps, `${path.where} ${held.signal}`).toContain(held.quote);
      }
    }
  });
});

describe('a missed date costs weeks, not the meeting', () => {
  it('each late meeting that ends without one leaves the signature a week later, until it is won', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite');
      const missed: Trajectory = { ...deal, sessions: deal.sessions.map((session, index) => (index >= 10 ? { ...session, commitment: null } : session)) };
      expect(datedSteps(missed), path.where).toEqual({ agreed: 2, total: 4, missed: 2 });
      expect(dealCalendar(curriculum, missed).signature, path.where).toBe(dealCalendar(curriculum, deal).signature! + 2);
      const won = { ...missed, sessions: [...missed.sessions, { ...deal.sessions[11]!, id: 'again' }] };
      expect(datedSteps(won)!.missed, path.where).toBe(1);
    }
  });

  it('a soft or trap answer never wins one', () => {
    for (const path of paths) {
      for (const meeting of [9, 10, 11, 12]) {
        for (const style of ['weak', 'trap'] as const) expect(meetingOf(curriculum, path, meeting, style).commitment, `${path.where} ${meeting} ${style}`).toBeNull();
      }
    }
  });

  it('no saved deal falls back: proof saved before levels counts as held twice, and late meetings without a date are not scored', () => {
    for (const path of paths) {
      const { deal } = playDeal(curriculum, path, () => 'elite', 12);
      const old = { ...deal, sessions: deal.sessions.map(({ live: _live, commitment: _commitment, ...session }) => session) } as Trajectory;
      expect(forecastFor(curriculum, upTo(old, 6)).stage, path.where).toBe(3);
      expect(forecastFor(curriculum, old), path.where).toMatchObject({ stage: 3, dates: null });
      expect(datedSteps(old)).toBeNull();
    }
  });
});

describe('the words', () => {
  it('every late meeting ends on one dated step, asked for and agreed, and no two on a deal are alike', () => {
    for (const path of paths) {
      const asks = new Set<string>();
      for (const meeting of [9, 10, 11, 12]) {
        const where = `${path.where} meeting ${meeting}`;
        const { rc, state } = setUpRoom(curriculum, { ...path, tier: Math.ceil(meeting / 3) as Tier, mode: 'drill', drillIndex: (meeting - 1) % 3 });
        let rs = state;
        let last = currentBeat(rc, rs)!;
        while (!roomDone(rs)) {
          last = currentBeat(rc, rs)!;
          rs = chooseMove(rc, rs, last.moves.findIndex((move) => move.kind === 'elite')).state;
        }
        expect(rs.commitment, where).toBeDefined();
        const ask = last.moves.find((move) => move.kind === 'elite')!.text;
        const reply = rs.sim.turns.find((turn) => turn.id === rs.commitment!.turnId)!.content;
        expect(reply, where).toMatch(DATE);
        expect(asks.has(ask), where).toBe(false);
        asks.add(ask);
        if (rc.arc) continue;
        expect(last.id, where).toContain('commit');
        expect(ask.split(/\s+/).length, ask).toBeLessThanOrEqual(22);
        expect(reply.split(/\s+/).length, reply).toBeLessThanOrEqual(20);
        expect(`${ask} ${reply}`, where).not.toMatch(/\b(he|she|his|her|him|hers)\b|—|!/i);
      }
    }
  });
});
