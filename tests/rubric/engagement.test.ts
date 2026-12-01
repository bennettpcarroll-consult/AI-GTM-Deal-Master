import { describe, expect, it } from 'vitest';
import { allPaths } from '../../src/lib/paths';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, postureFor, roomDone, setUpRoom, type MoveKind } from '../../src/lib/deal-room';

/**
 * Engagement gates from QA round 4 (2026-12-01, docs/qa/2026-12-01-round-4.md). Themes T15 to T21: text load,
 * sameness, dead moments, tells, invisible state, no pull and empty rewards. Each gate would have failed on the
 * build the reviewers played.
 */
const curriculum = loadCurriculum();
const paths = allPaths(curriculum);

function play(input: Parameters<typeof setUpRoom>[1], pick: (step: number) => MoveKind, onStep?: (info: { by?: string; kind: MoveKind; posture: string; heard?: string }) => void) {
  const { rc, state } = setUpRoom(curriculum, input);
  let rs = state;
  for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
    const beat = currentBeat(rc, rs)!;
    const want = pick(step);
    const index = Math.max(0, beat.moves.findIndex((move) => move.kind === want));
    const { state: next, outcome } = chooseMove(rc, rs, index);
    onStep?.({ by: outcome.heard?.by, kind: beat.moves[index]!.kind, posture: outcome.posture, heard: outcome.heard?.thought });
    rs = next;
  }
  return rs;
}

describe('T19 posture that bites', () => {
  it('turns the person a miss answered Guarded or worse, on every path and pillar', () => {
    for (const path of paths) {
      for (const tier of TIERS) {
        for (const drillIndex of [0, 1, 2]) {
          play({ ...path, tier, mode: 'drill', drillIndex }, (step) => (step % 3 === 1 ? 'trap' : step % 3 === 2 ? 'weak' : 'elite'), ({ kind, posture, by }) => {
            if (kind !== 'elite') expect(['guarded', 'checking_out', 'gone'], `${path.clusterId} x ${path.verticalId} ${path.seatId ?? ''} P${tier} D${drillIndex + 1} (${by})`).toContain(posture);
          });
        }
      }
    }
  });

  it('wins a cooled person back with a strong move', () => {
    const rs = play({ ...paths[0]!, tier: 1, mode: 'drill', drillIndex: 0 }, (step) => (step === 0 ? 'weak' : 'elite'));
    expect(rs.cold ?? []).toHaveLength(0);
    expect(postureFor(rs, undefined)).not.toBe('gone');
  });
});

describe('T16 and T18 a retry tests the skill, not memory', () => {
  it('turns the option order of every beat on a retry', () => {
    for (const path of paths) {
      const first = setUpRoom(curriculum, { ...path, tier: 1, mode: 'drill', drillIndex: 0 });
      const retry = setUpRoom(curriculum, { ...path, tier: 1, mode: 'drill', drillIndex: 0, attempt: 1 });
      const a = currentBeat(first.rc, first.state)!.moves.map((move) => move.text);
      const b = currentBeat(retry.rc, retry.state)!.moves.map((move) => move.text);
      expect(b, `${path.clusterId} x ${path.verticalId} ${path.seatId ?? ''}`).not.toEqual(a);
      expect([...b].sort()).toEqual([...a].sort());
    }
  });
});

describe('T16 what the buyer heard is said once', () => {
  it('never shows the same "hears" line twice in one meeting', () => {
    for (const path of paths) {
      for (const tier of TIERS) {
        for (const drillIndex of [0, 1, 2]) {
          const seen = new Set<string>();
          play({ ...path, tier, mode: 'drill', drillIndex }, (step) => (['elite', 'weak', 'elite', 'trap'] as MoveKind[])[step % 4]!, ({ heard }) => {
            if (!heard) return;
            expect(seen.has(heard), `${path.clusterId} x ${path.verticalId} P${tier} D${drillIndex + 1}: "${heard}"`).toBe(false);
            seen.add(heard);
          });
        }
      }
    }
  });
});

describe('teaches the right lesson', () => {
  it('never tags a twist-beat trap "pitching too early": the person cutting in has just named the problem (A-405)', () => {
    for (const [path, pillars] of Object.entries(curriculum.interrupts)) {
      for (const [tier, interrupt] of Object.entries(pillars ?? {})) expect(interrupt?.failures.trap, `${path} P${tier}`).not.toBe('early_pitch');
    }
  });

  it('asks one briefing question whose answer is not copied from the cards (A-417)', () => {
    for (const id of CLUSTER_IDS) {
      const { lesson } = curriculum.clusters[id];
      expect(lesson.quiz).toHaveLength(1);
      const answer = lesson.quiz[0]!.options[lesson.quiz[0]!.answer]!.toLowerCase();
      for (const card of lesson.cards) expect(card.body.toLowerCase().includes(answer), `${id}: "${answer}"`).toBe(false);
    }
  });
});
