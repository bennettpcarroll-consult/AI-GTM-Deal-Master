import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { chooseMove, currentBeat, roomDone, setUpRoom } from '../../src/lib/deal-room';
import { targetStakeholdersForMove } from '../../src/lib/option-metadata';
import { allPaths } from '../../src/lib/paths';
import { countWords, planReveal, proofDwellMs, replyDwellMs } from '../../src/lib/reveal';
import type { Tier } from '../../src/lib/curriculum/schema';
import { roomSource } from '../helpers/room';

/**
 * Everything in the room can be read (rigor audit 2026-12-21, wave 2 part 2). The audit found proof lines up for two
 * seconds, a coach's whisper behind the painted table, badges for people who never spoke, hints only a mouse could see
 * and a price squeeze cut off mid-sentence.
 */
const curriculum = loadCurriculum();
const TIERS: Tier[] = [1, 2, 3, 4];
const paths = allPaths(curriculum);
const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

describe('room legibility', () => {
  it('holds a line that proves a signal at a full reading pace, even for a brisk player, and catches in the line itself', () => {
    let proofs = 0;
    let earned = 0;
    let catches = 0;
    for (const path of paths) {
      for (const tier of TIERS) {
        // Every tier's second meeting, where most interrupts land; the deal-truth gate plays the rest.
        const setup = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex: 1 });
        let state = setup.state;
        while (!roomDone(state)) {
          const beat = currentBeat(setup.rc, state)!;
          if (beat.catchLine) {
            catches += 1;
            // The sentences are tapped where the buyer said them, so together they must be the line on the table.
            expect(state.sim.turns.at(-1)?.content).toBe(beat.catchLine.sentences.join(' '));
          }
          const next = chooseMove(setup.rc, state, Math.max(0, beat.moves.findIndex((move) => move.kind === 'elite')));
          const evidence = next.outcome.evidence;
          const plan = planReveal({ prev: state, next: next.state, outcome: next.outcome, goal: null, coached: true, reduced: false, brisk: true });
          const line = plan.added.replies.find((turn) => turn.id === evidence?.turnId);
          // Half an answer is evidence too: every reply a strong move earned holds, not only the one that proves a signal.
          if (next.outcome.kind === 'elite') {
            plan.added.replies.forEach((turn, index) => {
              const start = plan.spots.find((spot) => spot.id === turn.id)!.at;
              const end = index + 1 < plan.added.replies.length ? plan.spots.find((spot) => spot.id === plan.added.replies[index + 1]!.id)!.at : plan.at.state!;
              earned += 1;
              expect(end - start, turn.content).toBeGreaterThanOrEqual(proofDwellMs(countWords(turn.content)));
            });
          }
          if (line && evidence?.level === 'verbatim') {
            proofs += 1;
            expect(plan.at.state! - plan.spots.find((spot) => spot.id === line.id)!.at).toBeGreaterThanOrEqual(proofDwellMs(countWords(line.content)));
          }
          state = next.state;
        }
      }
    }
    expect(proofs).toBeGreaterThan(300);
    expect(earned).toBeGreaterThan(proofs);
    expect(catches).toBeGreaterThan(20);
    expect(proofDwellMs(17)).toBeGreaterThan(replyDwellMs(17) * 2);
    expect(proofDwellMs(80)).toBe(4500);
  });

  it('names a target only when the move names one', () => {
    const seats = [
      { key: 'ciso', name: 'CISO', role: 'CISO' },
      { key: 'cfo', name: 'CFO', role: 'CFO' }
    ];
    const move = (text: string) => ({ text, kind: 'elite' }) as Parameters<typeof targetStakeholdersForMove>[0];
    expect(targetStakeholdersForMove(move('What would make this worth a second meeting?'), seats)).toEqual([]);
    expect(targetStakeholdersForMove(move('What does the CFO need to see before signing?'), seats)).toEqual(['cfo']);
  });

  it('hides nothing: hints on touch and keyboard, the whisper above the table, the squeeze and your line in full', () => {
    const css = read('src/app/globals.css');
    const room = roomSource();
    expect(css).toMatch(/@media \(hover: none\) \{\s*\[data-hint-chips\] \{ @apply opacity-100; \}/);
    expect(css).toContain("[data-moves]:focus-visible [data-hint-chips] { @apply opacity-100; }");
    expect(room).not.toMatch(/data-hint-chips="" className="[^"]*opacity-0/);
    expect(css).toMatch(/\.painted-room \.table-aside-slot \{[^}]*z-index: 41;/);
    expect(read('src/components/reveal/hold-the-line.tsx')).not.toMatch(/truncate|line-clamp/);
    expect(room).not.toMatch(/data-your-line="held"[^>]*line-clamp/);
  });

  it('shuffles the three answers to the squeeze, so the right one has no fixed place', () => {
    const hold = read('src/components/reveal/hold-the-line.tsx');
    expect(hold).toContain('shuffleBySeed(answers, pushback.beatId)');
    expect(hold).not.toContain("key: '1'");
  });
});
