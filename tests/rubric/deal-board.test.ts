import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { dealBoard } from '../../src/lib/deal-board';
import { forecastFor } from '../../src/lib/forecast';
import type { SessionRecord, Trajectory } from '../../src/lib/store';

/**
 * One deal board (Round 12, T1 and T2, Grok and Claude 2 of 2; docs/flywheel/round-12-synthesis.md). The eight
 * MEDDPICC signals are one object on the Deal page, the debrief and the deal review; the four counts it replaced
 * (room chips aside: "2 / 2", "6/22", "6 verified") do not come back, and the stage moves on named exit criteria.
 */
const curriculum = loadCurriculum();
const ROOT = path.join(__dirname, '..', '..');
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');

function meeting(id: string, proofs: { signal: string; bars: 3 | 4; by: string; text: string }[]): SessionRecord {
  return {
    id,
    tier: 1,
    mode: 'drill',
    drillId: 'd1',
    score: 100,
    passed: true,
    autoFailIds: [],
    bindings: Object.fromEntries(proofs.map((proof, index) => [proof.signal, { signal: proof.signal, bars: proof.bars, transcript_turn_id: `${id}-t${index}`, judge_rationale: '' }])) as SessionRecord['bindings'],
    transcript: proofs.map((proof, index) => ({ id: `${id}-t${index}`, speaker: 'buyer', speakerRole: proof.by, content: proof.text })),
    createdAt: new Date(0).toISOString()
  };
}
const deal = (sessions: SessionRecord[]) => ({ id: 'x', clusterId: 'foundation_models', verticalId: 'banking_fsi', createdAt: '', sessions, drills: {}, boss: {} }) as unknown as Trajectory;

describe('one deal board', () => {
  it('has the eight signals in one order, proven by the buyer who said it, with the newest words winning', () => {
    const board = dealBoard(curriculum, deal([
      meeting('m1', [{ signal: 'metrics', bars: 4, by: 'Gemma, Chief Credit Officer', text: 'Two hours a memo.' }, { signal: 'champion', bars: 3, by: 'Gemma, Chief Credit Officer', text: 'Maybe.' }]),
      meeting('m2', [{ signal: 'metrics', bars: 4, by: 'Jisoo, Head of AI Platform', text: 'Wrong figures are the issue.' }, { signal: 'identify_pain', bars: 4, by: 'Jisoo, Head of AI Platform', text: 'Rework kills us.' }])
    ]));
    expect(board.map((row) => row.signal)).toEqual(['metrics', 'economic_buyer', 'decision_criteria', 'decision_process', 'paper_process', 'identify_pain', 'champion', 'competition']);
    expect(board[0]).toMatchObject({ state: 'proven', quote: 'Wrong figures are the issue.', moved: false });
    expect(board.find((row) => row.signal === 'identify_pain')).toMatchObject({ state: 'proven', moved: true });
    expect(board.find((row) => row.signal === 'champion')?.state).toBe('heard');
    expect(board.find((row) => row.signal === 'competition')?.state).toBe('open');
  });

  it('counts a signal the buyer states in any meeting, whatever it targeted, and names what the next stage needs', () => {
    const early = forecastFor(curriculum, deal([meeting('m1', [{ signal: 'identify_pain', bars: 4, by: 'Gemma', text: 'Rework.' }])]));
    expect(early).toMatchObject({ stage: 0, verified: 1, slots: 8 });
    expect(early.needs).toEqual(curriculum.room.forecast.best_case);
    const four = curriculum.room.forecast.best_case.map((signal) => ({ signal, bars: 4 as const, by: 'Jisoo', text: 'Yes.' }));
    expect(forecastFor(curriculum, deal([meeting('m1', four)])).label).toBe('Best case');
  });

  it('every deal screen reads the board, and the retired counts stay gone', () => {
    const card = read('src/components/deal-card.tsx');
    const room = read('src/components/room-session.tsx');
    const recap = read('src/app/recap/[tier]/recap-page.tsx');
    for (const source of [card, room, recap]) expect(source).toContain('<DealBoard');
    expect(card).not.toContain('${forecast.verified}/${forecast.slots}');
    expect(room).not.toMatch(/label: 'Trust'/);
    expect(room).not.toMatch(/label: 'Signals'/);
    expect(recap).not.toMatch(/label: 'First time'|label: 'Drills'/);
    expect(read('src/lib/forecast.ts')).not.toMatch(/best_case_at|commit_at|proofSlots/);
  });
});
