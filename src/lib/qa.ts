import type { Curriculum } from './curriculum/load';
import { TIERS } from './curriculum/schema';
import { chooseMove, currentBeat, roomDone, setUpRoom, type MoveKind, type RoomInput } from './deal-room';
import type { PathKey } from './paths';

/**
 * QA probes (docs/qa-method.md). Deterministic checks for the themes outside reviewers keep finding, so a finding
 * becomes a number CI can hold, not a one-off fix. Each probe plays a path the way a learner would: drill after drill,
 * in course order, with earlier meetings remembered.
 */

export type ProbeStrategy = (attempts: number) => MoveKind;

/** The four ways a tester plays: all elite, a weak first try, a trap first try, and weak throughout. */
export const PROBE_STRATEGIES: Record<string, ProbeStrategy> = {
  elite: () => 'elite',
  'weak first': (attempts) => (attempts === 0 ? 'weak' : 'elite'),
  'trap first': (attempts) => (attempts === 0 ? 'trap' : 'elite'),
  'weak throughout': () => 'weak'
};

export interface PlayedDrill {
  tier: number;
  drillIndex: number;
  /** Buyer lines in the order they were said, with the objection flag. */
  buyer: { content: string; objection: boolean }[];
  /** Every wrong option the learner was offered. */
  distractors: string[];
}

/** Plays one path, all twelve drills in course order, with one strategy. Objections raised earlier carry forward. */
export function playPath(curriculum: Curriculum, path: PathKey, strategy: ProbeStrategy): PlayedDrill[] {
  const heard: string[] = [];
  const out: PlayedDrill[] = [];
  for (const tier of TIERS) {
    for (const drillIndex of [0, 1, 2]) {
      const input: RoomInput = { clusterId: path.clusterId, verticalId: path.verticalId, ...(path.seatId ? { seatId: path.seatId } : {}), tier, mode: 'drill', drillIndex, heardObjections: [...heard] };
      const { rc, state } = setUpRoom(curriculum, input);
      let rs = state;
      const distractors: string[] = [];
      for (let step = 0; step < 120 && !roomDone(rs); step += 1) {
        const beat = currentBeat(rc, rs);
        if (!beat) break;
        for (const move of beat.moves) if (move.kind !== 'elite') distractors.push(move.text);
        const index = beat.moves.findIndex((move) => move.kind === strategy(rs.attempts));
        rs = chooseMove(rc, rs, index >= 0 ? index : 0).state;
      }
      const buyer = rs.sim.turns.filter((turn) => turn.speaker === 'buyer').map((turn) => ({ content: turn.content, objection: Boolean(turn.objection) }));
      for (const turn of buyer) if (turn.objection && !heard.includes(turn.content)) heard.push(turn.content);
      out.push({ tier, drillIndex, buyer, distractors });
    }
  }
  return out;
}

export interface Repetition {
  /** Objections a buyer raised in more than one drill of the path. Must be zero. */
  objections: string[];
  /** Buyer lines (not objections) said in more than one drill of the path. */
  buyerLines: string[];
  /** Wrong options offered in more than one drill of the path. */
  distractors: string[];
}

/** Lines that recur across the drills of one path, over every probe strategy. */
export function pathRepetition(curriculum: Curriculum, path: PathKey): Repetition {
  const drillsOf = { objections: new Map<string, Set<string>>(), buyerLines: new Map<string, Set<string>>(), distractors: new Map<string, Set<string>>() };
  const note = (map: Map<string, Set<string>>, line: string, drill: string) => map.set(line, (map.get(line) ?? new Set()).add(drill));
  for (const strategy of Object.values(PROBE_STRATEGIES)) {
    for (const drill of playPath(curriculum, path, strategy)) {
      const key = `${drill.tier}.${drill.drillIndex + 1}`;
      for (const turn of drill.buyer) note(turn.objection ? drillsOf.objections : drillsOf.buyerLines, turn.content, key);
      for (const line of drill.distractors) note(drillsOf.distractors, line, key);
    }
  }
  const repeated = (map: Map<string, Set<string>>) => [...map.entries()].filter(([, drills]) => drills.size > 1).map(([line]) => line);
  return { objections: repeated(drillsOf.objections), buyerLines: repeated(drillsOf.buyerLines), distractors: repeated(drillsOf.distractors) };
}
