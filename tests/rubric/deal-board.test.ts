import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { boardChrome, dealBoard, meetingDelta } from '../../src/lib/deal-board';
import { forecastFor, provenOutside } from '../../src/lib/forecast';
import { anchorAnswer, anchorFor } from '../../src/lib/anchor';
import { dealHeader, meetingGoal } from '../../src/lib/deal-header';
import { setUpRoom } from '../../src/lib/deal-room';
import { allPaths } from '../../src/lib/paths';
import { SIGNAL_IDS, TIERS, type SignalId } from '../../src/lib/curriculum/schema';
import { addOrActivateTrajectory, emptyAppState, type SessionRecord, type Trajectory } from '../../src/lib/store';
import { roomSource } from '../helpers/room';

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

  // Buying-order stage exit gates (2026-12-18): Discovery [identify_pain, metrics] -> Validation [decision_criteria, champion]
  // -> Business case [economic_buyer, competition] -> Procurement [decision_process, paper_process] -> Closed won.
  it('counts a signal the buyer states in any meeting, whatever it targeted, and names what the next stage needs', () => {
    const [first, second] = curriculum.room.forecast.gates;
    expect(curriculum.room.forecast.gates).toEqual([
      ['identify_pain', 'metrics'],
      ['decision_criteria', 'champion'],
      ['economic_buyer', 'competition'],
      ['decision_process', 'paper_process']
    ]);
    const early = forecastFor(curriculum, deal([meeting('m1', [{ signal: 'competition', bars: 4, by: 'Gemma', text: 'OpenAI is on the floor.' }])]));
    expect(early).toMatchObject({ stage: 0, label: 'Discovery', verified: 1, slots: 8, slipped: null });
    expect(early.needs).toEqual(SIGNAL_IDS.filter((signal) => first.includes(signal)));
    const opening = first.map((signal) => ({ signal, bars: 4 as const, by: 'Jisoo', text: 'Yes.' }));
    const validation = forecastFor(curriculum, deal([meeting('m1', opening)]));
    expect(validation.label).toBe('Validation');
    expect(validation.needs).toEqual(SIGNAL_IDS.filter((signal) => second.includes(signal)));
  });

  it('decays qualification to at_risk when a later failed meeting challenges a proven signal, and heals on re-verification', () => {
    const [first] = curriculum.room.forecast.gates;
    const won = meeting('m1', first.map((signal) => ({ signal, bars: 4 as const, by: 'Jisoo', text: 'A$1.4M baseline.' })));
    const challenged = { ...meeting('m2', [{ signal: 'metrics', bars: 3, by: 'Ewan', text: 'Finance questions that math.' }]), passed: false };
    const decayedBoard = dealBoard(curriculum, deal([won, challenged]));
    const metricsRow = decayedBoard.find((row) => row.signal === 'metrics');
    expect(metricsRow).toMatchObject({ state: 'at_risk', moved: true, quote: 'A$1.4M baseline.' });
    // Stage advancement is held while a gate signal is in Re-test.
    const decayedForecast = forecastFor(curriculum, deal([won, challenged]));
    expect(decayedForecast.stage).toBe(0);
    expect(decayedForecast.needs).toContain('metrics');
    // Re-verifying the signal heals it back to proven and restores Validation.
    const healed = meeting('m3', [{ signal: 'metrics', bars: 4, by: 'Ewan', text: 'A$1.4M Year 1 signed off.' }]);
    const healedBoard = dealBoard(curriculum, deal([won, challenged, healed]));
    expect(healedBoard.find((row) => row.signal === 'metrics')).toMatchObject({ state: 'proven', previousState: 'at_risk', moved: true });
    expect(forecastFor(curriculum, deal([won, challenged, healed])).label).toBe('Validation');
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
    expect(roomSource()).toContain('after.slipped');
  });

  it('every deal screen reads the 4-stage board, supports inline pillar dossier & Beat 3 return auto-peek, and keeps retired counts gone', () => {
    const card = read('src/components/deal-hairline.tsx') + read('src/components/deal-card.tsx');
    const boardUi = read('src/components/deal-board.tsx');
    const shell = read('src/components/app-shell.tsx');
    const room = roomSource();
    const recap = read('src/app/recap/[tier]/recap-page.tsx');
    for (const source of [card, room, recap]) expect(source).toContain('<DealBoard');
    expect(boardUi).toContain('data-stage-column');
    expect(boardUi).toContain('data-pillar-dossier');
    expect(card).toContain('justReturned');
    expect(card).toContain('data-progress-badge');
    expect(shell).toContain('data-nav-dot');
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
    const card = read('src/components/deal-hairline.tsx') + read('src/components/deal-card.tsx');
    const room = roomSource();
    expect(card.match(/provenOutside\(/g)?.length).toBeGreaterThanOrEqual(2);
    expect(room).toContain('anchorFor(curriculum.room.huddle, setup.state.sim.targetSignals, isBoss, provenElsewhere)');
    // The huddle's prep is a new job each meeting, so nothing proven is prepared for again (meeting-prep.test.ts, 2026-12-26).
    expect(room).toContain('prepOptions(setup.rc, setup.state.sim.targetSignals, dealMeeting(tier, drillIndex), {');
    expect(room).not.toMatch(/next: nextSentence/);
    // The RVP names the last meeting by its deal number (pillar 2's first huddle said "meeting 0").
    expect(room).toContain('memory.breakout, { name: coldName, n: carry?.meeting ?? dealMeeting(tier, drillIndex) - 1 }');
    expect(read('src/lib/anti-quiz.ts')).not.toMatch(/through Friday|signature this week/);
  });
});

/**
 * The Deal hero's targets, Needs line and dashed highlights are one list, on every path and every meeting.
 * A slipped or at-risk signal is the only red, and the risk slot follows slipped, veto, rival, finance.
 */
describe('the hero agrees with itself', () => {
  const labels = Object.fromEntries(SIGNAL_IDS.map((signal) => [signal, signal])) as Record<SignalId, string>;

  it('chips, Needs and highlights are the meeting targets, on every path', () => {
    const card = read('src/components/deal-hairline.tsx') + read('src/components/deal-card.tsx');
    expect(card).toContain('highlight={header.targets}');
    expect(card).toContain('header.needsLabels');
    expect(card).toContain('header.targets.map');
    expect(card).not.toContain('forecast.needs');
    for (const path of allPaths(curriculum)) {
      const trajectory = addOrActivateTrajectory(emptyAppState(), path.clusterId, path.verticalId, [], '2026-12-14T00:00:00.000Z', path.seatId).trajectories[0]!;
      for (const tier of TIERS) {
        for (const drillIndex of [0, 1, 2]) {
          const targets = setUpRoom(curriculum, {
            clusterId: path.clusterId,
            verticalId: path.verticalId,
            ...(path.seatId ? { seatId: path.seatId } : {}),
            tier,
            mode: 'drill',
            drillIndex,
            attempt: 0
          }).state.sim.targetSignals;
          const where = `${path.where} tier ${tier} drill ${drillIndex + 1}`;
          const header = dealHeader({ targets, labels, proven: new Set(), failedTargets: [], dealSlipped: false, hasVeto: true, rivalActive: true, financeScrutiny: false });
          expect(header.targets, where).toEqual(SIGNAL_IDS.filter((signal) => targets.includes(signal)));
          expect(header.highlight, where).toEqual(header.targets);
          expect(header.needsLabels, where).toEqual(header.targets.map((signal) => labels[signal]));
          expect(header.red, where).toEqual([]);
        }
      }
    }
  });

  it('a slipped signal is red, and it outranks the veto, the rival and finance', () => {
    const slipped = dealHeader({
      targets: ['champion', 'paper_process'],
      labels: { champion: 'Champion', paper_process: 'Paper process', identify_pain: 'Identify pain' },
      proven: new Set(['metrics']),
      failedTargets: ['identify_pain'],
      dealSlipped: true,
      hasVeto: true,
      rivalActive: true,
      financeScrutiny: true
    });
    expect(slipped.highlight).toEqual(['paper_process', 'champion']);
    expect(slipped.needsLabels).toEqual(['Paper process', 'Champion']);
    expect(slipped.slipped).toEqual(['identify_pain']);
    expect(slipped.atRisk).toEqual(['paper_process', 'champion']);
    expect(slipped.red).toEqual(['paper_process', 'identify_pain', 'champion']);
    expect(slipped.risk).toBe('slipped');
    expect(slipped.riskSignal).toBe('identify_pain');
    const veto = dealHeader({ targets: ['champion'], labels, proven: new Set(), failedTargets: [], dealSlipped: false, hasVeto: true, rivalActive: true, financeScrutiny: true });
    expect(veto.risk).toBe('veto');
    const rival = dealHeader({ targets: ['champion'], labels, proven: new Set(), failedTargets: [], dealSlipped: false, hasVeto: false, rivalActive: true, financeScrutiny: true });
    expect(rival.risk).toBe('rival');
    const finance = dealHeader({ targets: ['champion'], labels, proven: new Set(), failedTargets: [], dealSlipped: false, hasVeto: false, rivalActive: false, financeScrutiny: true });
    expect(finance.risk).toBe('finance');
    expect(dealHeader({ targets: [], labels, proven: new Set(), failedTargets: [], dealSlipped: false, hasVeto: false, rivalActive: false, financeScrutiny: false }).risk).toBe('clear');
  });

  it('names the meeting from its targets', () => {
    const words = { one: 'Meeting {n}: win {a}.', two: 'Meeting {n}: win {a} and {b}.', more: 'Meeting {n}: win {a}.' };
    expect(meetingGoal(3, ['someone who will sell it inside', 'the path through legal and procurement'], words)).toBe(
      'Meeting 3: win someone who will sell it inside and the path through legal and procurement.'
    );
  });
});

describe('the debrief says each thing once', () => {
  it('a proven cell is never dashed, on every path, even when it is this meeting\'s target', () => {
    expect(read('src/components/deal-board.tsx')).toContain('boardChrome(');
    expect(read('src/components/deal-board.tsx')).not.toContain("focus ? 'border-dashed'");
    for (const path of allPaths(curriculum)) {
      const trajectory = addOrActivateTrajectory(emptyAppState(), path.clusterId, path.verticalId, [], '2026-12-14T00:00:00.000Z', path.seatId).trajectories[0]!;
      const targets = setUpRoom(curriculum, {
        clusterId: path.clusterId,
        verticalId: path.verticalId,
        ...(path.seatId ? { seatId: path.seatId } : {}),
        tier: 1,
        mode: 'drill',
        drillIndex: 0,
        attempt: 0
      }).state.sim.targetSignals;
      const proved = meeting('m1', targets.map((signal) => ({ signal, bars: 4 as const, by: 'Buyer', text: 'Yes.' })));
      const board = dealBoard(curriculum, deal([proved]));
      for (const row of board) {
        const chrome = boardChrome(row.state, targets.includes(row.signal), true);
        if (row.state === 'proven') expect(chrome.dashed, `${path.where} ${row.signal}`).toBe(false);
      }
    }
    expect(boardChrome('proven', true, true)).toEqual({ dashed: false, danger: false });
    expect(boardChrome('open', true, false).dashed).toBe(true);
  });

  it('the move count and the board each render once, and the so-what comes from that board on every path', () => {
    const room = roomSource();
    const debrief = room.slice(room.indexOf('function Debrief'), room.indexOf('function sessionMisses'));
    expect(debrief.match(/<DealBoard/g)?.length).toBe(1);
    expect(debrief.match(/<ProgressBar/g)?.length).toBe(1);
    expect(debrief).not.toContain('Move by move');
    const words = curriculum.room.deal_card;
    for (const path of allPaths(curriculum)) {
      const trajectory = addOrActivateTrajectory(emptyAppState(), path.clusterId, path.verticalId, [], '2026-12-14T00:00:00.000Z', path.seatId).trajectories[0]!;
      const targets = setUpRoom(curriculum, {
        clusterId: path.clusterId,
        verticalId: path.verticalId,
        ...(path.seatId ? { seatId: path.seatId } : {}),
        tier: 1,
        mode: 'drill',
        drillIndex: 0,
        attempt: 0
      }).state.sim.targetSignals;
      const board = dealBoard(curriculum, deal([meeting('m1', targets.map((signal) => ({ signal, bars: 4 as const, by: 'Buyer', text: 'Yes.' })))]));
      const line = meetingDelta(board, null, { won: words.so_won, won_only: words.so_won_only, slipped: words.so_slipped, none: words.so_none });
      const won = board.filter((row) => row.moved && row.state === 'proven').map((row) => row.label);
      expect(line, path.where).toContain('won');
      expect(won.every((label) => line.includes(label)), path.where).toBe(true);
      expect(line.match(/won/g)?.length, path.where).toBe(1);
    }
  });

  it('the ticket opens the ledger, and the forward arrow stays on the one action', () => {
    const card = read('src/components/deal-hairline.tsx') + read('src/components/deal-card.tsx');
    expect(card).toContain('onLedger');
    expect(card).toContain('whitespace-nowrap');
    // Phone chips read the curriculum's short names; no hardcoded label map, and the ledger control keeps the 44px tap floor.
    expect(card).toContain('signal.short');
    expect(card).not.toContain('SHORT_SIGNAL');
    expect(card).not.toContain('h-control');
    expect(card).toContain('words.brief_veto');
    const actionAt = card.indexOf('data-deal-action');
    expect(card.slice(actionAt, actionAt + 500)).toContain('ArrowRight');
    expect(card).toContain('ChevronRight');
    const debrief = roomSource();
    const body = debrief.slice(debrief.indexOf('function Debrief'), debrief.indexOf('function sessionMisses'));
    expect(body.match(/<DealBoard/g)?.length).toBe(1);
  });
});
