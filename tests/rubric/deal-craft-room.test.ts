import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { afterYouLeft, legalLine, type Heard } from '../../src/lib/after-you-left';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { DEAL_MEETINGS } from '../../src/lib/constants';
import { meetingTargets } from '../../src/lib/deal-room';
import { allPaths } from '../../src/lib/paths';
import { roomSource } from '../helpers/room';
import { playDeal } from '../helpers/play-deal';

/**
 * Deal craft, part 2 (2026-12-26): people on both sides of the meeting. The huddle seats your Legal when the contract is
 * open, and the debrief shows everyone you met, the line that won it, and what they said once you had left.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);
const BROKEN = /[{}—]|undefined|null|NaN/;
const meetings = Array.from({ length: DEAL_MEETINGS }, (_, index) => index + 1);

describe('after you leave', () => {
  it('says something different after each of twelve won meetings, on every path', () => {
    for (const path of paths) {
      const lines = meetings.map((meeting) => afterYouLeft(curriculum, path, meeting, () => 'proven').line);
      expect(new Set(lines).size, path.where).toBe(DEAL_MEETINGS);
      for (const line of lines) expect(line, path.where).not.toMatch(BROKEN);
    }
  }, 60_000);

  it('talks only about what the meeting came for, and about the gap before the win', () => {
    for (const path of paths) for (const meeting of meetings) {
      const targets = meetingTargets(curriculum, path, meeting);
      for (const gap of targets) {
        const heard = (signal: string): Heard => (signal === gap ? 'missing' : 'proven');
        expect(afterYouLeft(curriculum, path, meeting, heard), `${path.where} ${meeting}`).toMatchObject({ signal: gap, state: 'missing' });
      }
      expect(targets).toContain(afterYouLeft(curriculum, path, meeting, () => 'proven').signal);
    }
  }, 60_000);

  it('brings no evidence of its own: no figure, no name, no date', () => {
    const lines = Object.values(curriculum.room.after.lines).flatMap((states) => Object.values(states).flat());
    expect(new Set(lines).size).toBe(lines.length);
    for (const line of lines) expect(line).not.toMatch(/\d|[$%{]/);
  });
});

describe('your Legal in the huddle', () => {
  it('speaks at every meeting about the contract, never says the same thing twice, and holds back its length until a buyer says it', () => {
    for (const path of paths) {
      const said: string[] = [];
      for (const meeting of meetings) {
        const { deal } = playDeal(curriculum, path, () => 'elite', meeting - 1);
        const line = legalLine(curriculum, deal, meeting);
        if (meetingTargets(curriculum, path, meeting).includes('paper_process')) expect(line, `${path.where} ${meeting}`).toBeTruthy();
        if (line) said.push(line);
      }
      expect(said[0], path.where).not.toMatch(/week/);
      expect(new Set(said).size, path.where).toBe(said.length);
      for (const line of said) expect(line, path.where).not.toMatch(BROKEN);
    }
  }, 60_000);
});

describe('the debrief', () => {
  const room = roomSource();
  const body = room.slice(room.indexOf('<section data-debrief=""'), room.indexOf('function transitionOf'));
  it('puts the plan, the winning line, the faces and the whisper in what moved, before the read', () => {
    const at = ['data-debrief-delta', '<PlanStrip', '<WonQuote', '<FaceStrip', '<DoorCloses', 'data-coach-read'].map((mark) => (mark === 'data-coach-read' ? body.indexOf('<VpRead') : body.indexOf(mark)));
    expect(at.every((index) => index >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
  it('is walked out by the VP who briefed you', () => {
    expect(readFileSync('src/components/room-session.tsx', 'utf8')).toContain('vp={pod.members.rvp}');
  });
});
