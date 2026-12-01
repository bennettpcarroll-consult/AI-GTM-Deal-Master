import { allPaths } from '../../src/lib/paths';
import type { Curriculum } from '../../src/lib/curriculum/load';
import { TIERS } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, firstPickScore, roomDone, setUpRoom, type Move } from '../../src/lib/deal-room';

/**
 * Cheat bots (QA round 5, LU-18): players that never read for meaning. Each picks a move from surface form alone. A
 * bot that passes drills proves a tell, whatever the rate gates say. The "learned" bots have seen every option in the
 * game with its grade, so they are an upper bound on a player who notices patterns over many drills.
 */
const STOP = new Set('the a an and or of to in on for with is are be we you your our i it that this what how will would can do does which who when if at by from as so not'.split(' '));
const words = (text: string) => new Set(text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((word) => word.length > 2 && !STOP.has(word)));
const echo = (text: string, buyer: string) => {
  const heard = words(buyer);
  return [...words(text)].filter((word) => heard.has(word)).length;
};
export const opener = (text: string) => text.toLowerCase().replace(/[^a-z ,:']/g, '').split(/\s+/).slice(0, 2).join(' ');
export const closer = (text: string) => text.toLowerCase().replace(/[^a-z ?]/g, ' ').trim().split(/\s+/).slice(-2).join(' ');

type Pick = (moves: Move[], buyer: string) => number;
const best = (scores: number[]) => scores.indexOf(Math.max(...scores));

interface Decision { moves: Move[]; buyer: string }

/** Every decision on the strong path of every drill (the options a player meets). */
export function decisions(curriculum: Curriculum): Decision[] {
  const out: Decision[] = [];
  for (const path of allPaths(curriculum)) for (const tier of TIERS) for (const drillIndex of [0, 1, 2]) {
    const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
    let rs = state;
    for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
      const beat = currentBeat(rc, rs)!;
      out.push({ moves: beat.moves, buyer: [...rs.sim.turns].reverse().find((turn) => turn.speaker === 'buyer')?.content ?? '' });
      rs = chooseMove(rc, rs, Math.max(0, beat.moves.findIndex((move) => move.kind === 'elite'))).state;
    }
  }
  return out;
}

/** How often each surface key (first two words, last two words) sat on the strong move, across the whole game. */
function learned(all: Decision[], key: (text: string) => string) {
  const seen = new Map<string, { elite: number; total: number }>();
  for (const { moves } of all) for (const move of moves) {
    const k = key(move.text);
    const entry = seen.get(k) ?? { elite: 0, total: 0 };
    entry.total += 1;
    if (move.kind === 'elite') entry.elite += 1;
    seen.set(k, entry);
  }
  // Keys seen fewer than 20 times carry no pattern a player could learn; they score at chance.
  return (text: string) => {
    const entry = seen.get(key(text));
    return entry && entry.total >= 20 ? entry.elite / entry.total : 1 / 3;
  };
}

export function bots(curriculum: Curriculum): Record<string, Pick> {
  const all = decisions(curriculum);
  const byOpener = learned(all, opener);
  const byCloser = learned(all, closer);
  return {
    echo: (moves, buyer) => best(moves.map((move) => echo(move.text, buyer))),
    longest: (moves) => best(moves.map((move) => move.text.length)),
    shortest: (moves) => best(moves.map((move) => -move.text.length)),
    question: (moves, buyer) => best(moves.map((move) => (move.text.trim().endsWith('?') ? 100 : 0) + echo(move.text, buyer))),
    learnedOpener: (moves, buyer) => best(moves.map((move) => byOpener(move.text) * 100 + echo(move.text, buyer))),
    learnedCloser: (moves, buyer) => best(moves.map((move) => byCloser(move.text) * 100 + echo(move.text, buyer))),
    learnedBoth: (moves, buyer) => best(moves.map((move) => (byOpener(move.text) + byCloser(move.text)) * 100 + echo(move.text, buyer)))
  };
}

/** Plays every drill with one bot: the share of strong picks and of drills it passes. */
export function playBot(curriculum: Curriculum, pick: Pick): { strong: number; passed: number; drills: number } {
  let picks = 0;
  let strong = 0;
  let drills = 0;
  let passed = 0;
  for (const path of allPaths(curriculum)) for (const tier of TIERS) for (const drillIndex of [0, 1, 2]) {
    const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
    let rs = state;
    for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
      const beat = currentBeat(rc, rs)!;
      const buyer = [...rs.sim.turns].reverse().find((turn) => turn.speaker === 'buyer')?.content ?? '';
      const index = Math.max(0, pick(beat.moves, buyer));
      picks += 1;
      if (beat.moves[index]!.kind === 'elite') strong += 1;
      rs = chooseMove(rc, rs, index).state;
    }
    drills += 1;
    if (firstPickScore(rs) >= 75 && !rs.walkedOut) passed += 1;
  }
  return { strong: strong / picks, passed: passed / drills, drills };
}

/**
 * The realistic cheat: a player who learns surface patterns as they go on one path. After every decision it knows the
 * grade of each option it saw (the sheet shows the strong move after a miss), keyed by opener and closer, and from then
 * on picks the option whose pattern scored best. Drills are played in path order, so later drills face a trained bot.
 */
export function playLearner(curriculum: Curriculum): { strong: number; passed: number; drills: number } {
  let picks = 0;
  let strong = 0;
  let drills = 0;
  let passed = 0;
  for (const path of allPaths(curriculum)) {
    const seen = new Map<string, { elite: number; total: number }>();
    const score = (text: string) =>
      [opener(text), closer(text)].reduce((sum, key) => {
        const entry = seen.get(key);
        return sum + (entry ? (entry.elite + 1 / 3) / (entry.total + 1) : 1 / 3);
      }, 0);
    for (const tier of TIERS) for (const drillIndex of [0, 1, 2]) {
      const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
      let rs = state;
      for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
        const beat = currentBeat(rc, rs)!;
        const buyer = [...rs.sim.turns].reverse().find((turn) => turn.speaker === 'buyer')?.content ?? '';
        const index = Math.max(0, best(beat.moves.map((move) => score(move.text) * 100 + echo(move.text, buyer))));
        picks += 1;
        if (beat.moves[index]!.kind === 'elite') strong += 1;
        for (const move of beat.moves) for (const key of [opener(move.text), closer(move.text)]) {
          const entry = seen.get(key) ?? { elite: 0, total: 0 };
          entry.total += 1;
          if (move.kind === 'elite') entry.elite += 1;
          seen.set(key, entry);
        }
        rs = chooseMove(rc, rs, index).state;
      }
      drills += 1;
      if (firstPickScore(rs) >= 75 && !rs.walkedOut) passed += 1;
    }
  }
  return { strong: strong / picks, passed: passed / drills, drills };
}
