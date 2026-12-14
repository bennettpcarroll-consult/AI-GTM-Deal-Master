import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { dealBoard } from '../../src/lib/deal-board';
import { forecastFor, provenOutside } from '../../src/lib/forecast';
import { anchorAnswer, anchorFor } from '../../src/lib/anchor';
import { SIGNAL_IDS } from '../../src/lib/curriculum/schema';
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

  // Round 14, T5 (3 of 3; Benney's deal-mechanics brief): five buying stages with cumulative exit criteria replace the
  // forecast words, and a deal slips one stage while its latest meeting has no next step.
  it('counts a signal the buyer states in any meeting, whatever it targeted, and names what the next stage needs', () => {
    const [first, second] = curriculum.room.forecast.gates;
    const early = forecastFor(curriculum, deal([meeting('m1', [{ signal: 'identify_pain', bars: 4, by: 'Gemma', text: 'Rework.' }])]));
    expect(early).toMatchObject({ stage: 0, label: 'Discovery', verified: 1, slots: 8, slipped: null });
    expect(early.needs).toEqual(first);
    const opening = first.map((signal) => ({ signal, bars: 4 as const, by: 'Jisoo', text: 'Yes.' }));
    const validation = forecastFor(curriculum, deal([meeting('m1', opening)]));
    expect(validation.label).toBe('Validation');
    expect(validation.needs).toEqual([...first, ...second].filter((signal) => !first.includes(signal)));
  });

  it('a deal slips one stage while its latest meeting has no next step, and recovers when that meeting is won', () => {
    const opening = curriculum.room.forecast.gates[0].map((signal) => ({ signal, bars: 4 as const, by: 'Jisoo', text: 'Yes.' }));
    const won = meeting('m1', opening);
    const lost = { ...meeting('m2', []), passed: false };
    const slipped = forecastFor(curriculum, deal([won, lost]));
    expect(slipped.label).toBe('Discovery');
    expect(slipped.slipped?.from).toBe('Validation');
    const recovered = forecastFor(curriculum, deal([won, lost, { ...meeting('m2', []), passed: true }]));
    expect(recovered).toMatchObject({ label: 'Validation', slipped: null });
    // The words say it once: on the Deal card and the debrief.
    expect(read('src/components/deal-card.tsx')).toContain('forecast.slipped');
    expect(read('src/components/room-session.tsx')).toContain('after.slipped');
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

/**
 * Never asked twice (Round 12, T4 and T5; Benney's no-repeat rule). A signal the buyer proved in another meeting of this
 * deal is named by its test, the huddle never offers a plan to qualify it again, the follow-up's next step is the
 * buyer's own words, and the price pushback promises no date the proven process cannot keep.
 */
describe('never asked twice', () => {
  const huddle = curriculum.room.huddle;
  it('has a tested phrase for every signal, never the same as the ask', () => {
    for (const signal of SIGNAL_IDS) expect(huddle.tested[signal], signal).not.toBe(huddle.signals[signal]);
  });

  it('names a signal proven elsewhere by its test, on the anchor and on its answer', () => {
    const proven = new Set(['metrics'] as const);
    const anchor = anchorFor(huddle, ['identify_pain', 'metrics'], false, proven);
    expect(anchor).toContain(huddle.signals.identify_pain);
    expect(anchor).toContain(huddle.tested.metrics);
    expect(anchor).not.toContain(huddle.signals.metrics);
    expect(anchorAnswer(huddle, ['identify_pain', 'metrics'], () => true, proven)).toContain(huddle.tested.metrics);
  });

  it('counts another meeting\'s proof, never a retry of the same meeting', () => {
    const one = meeting('m1', [{ signal: 'metrics', bars: 4, by: 'Gemma', text: 'Two hours.' }]);
    const again = { ...meeting('m2', [{ signal: 'champion', bars: 4, by: 'Gemma', text: 'I will.' }]), drillId: 'd3' };
    expect([...provenOutside(deal([one, again]), 1, 'd3')]).toEqual(['metrics']);
  });

  it('every screen passes what was proven elsewhere, and the follow-up and pushback use the buyer\'s words', () => {
    const card = read('src/components/deal-card.tsx');
    const room = read('src/components/room-session.tsx');
    expect(card.match(/provenOutside\(/g)?.length).toBeGreaterThanOrEqual(2);
    expect(room).toContain('anchorFor(curriculum.room.huddle, setup.state.sim.targetSignals, isBoss, provenElsewhere)');
    expect(room).toContain('signals: setup.state.sim.targetSignals.filter((signal) => !provenElsewhere.has(signal))');
    expect(room).not.toMatch(/next: nextSentence/);
    // The RVP names the last meeting by its deal number (pillar 2's first huddle said "meeting 0").
    expect(room).toContain('memory.breakout, { name: coldName, n: dealMeeting(tier, drillIndex) - 1 }');
    expect(read('src/lib/anti-quiz.ts')).not.toMatch(/through Friday|signature this week/);
  });
});
